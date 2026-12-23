#include "controller_wake.h"

#include <cmath>

#include "esp_bt.h"
#include "esp_mac.h"
#include "ping/ping_sock.h"

#include "esphome/components/wifi/wifi_component.h"
#include "esphome/core/application.h"
#include "esphome/core/hal.h"
#include "esphome/core/log.h"

namespace esphome {
namespace controller_wake {

static const char *const TAG = "controller_wake";

static const uint32_t PING_PERIOD_MS = 3000;
static const uint32_t PC_OFFLINE_AFTER_MS = 10000;  // no ping reply for this long: the PC is off or asleep
static const uint32_t COMMAND_TIMEOUT_MS = 1000;
static const uint32_t LE_REARM_MS = 1000;  // the radio can report the same pad only once per scan

static const uint16_t HCI_REJECT_CONNECTION = 0x040A;
static const uint16_t HCI_SET_EVENT_MASK = 0x0C01;
static const uint16_t HCI_RESET = 0x0C03;
static const uint16_t HCI_WRITE_SCAN_ENABLE = 0x0C1A;
static const uint16_t HCI_WRITE_PAGE_SCAN_ACTIVITY = 0x0C1C;
static const uint16_t HCI_WRITE_PAGE_SCAN_TYPE = 0x0C47;
static const uint16_t HCI_LE_SET_SCAN_PARAMS = 0x200B;
static const uint16_t HCI_LE_SET_SCAN_ENABLE = 0x200C;

QueueHandle_t ControllerWake::call_queue_ = nullptr;
portMUX_TYPE ControllerWake::extra_lock_ = portMUX_INITIALIZER_UNLOCKED;
AddressList ControllerWake::extra_shared_;
std::atomic<bool> ControllerWake::command_busy_{false};
std::atomic<uint32_t> ControllerWake::command_error_{0};
std::atomic<uint32_t> ControllerWake::last_ping_ok_{0};
std::atomic<bool> ControllerWake::ping_done_{true};

// Runs in the Bluetooth controller's task: only pass things on from here.
int ControllerWake::on_hci_packet_(uint8_t *data, uint16_t len) {
  if (len >= 7 && data[0] == 0x04 && data[1] == 0x0E) {  // Command Complete: count, opcode[2], status
    if (data[6] != 0)
      command_error_.store(((data[4] | (data[5] << 8)) << 8) | data[6]);
    command_busy_.store(false);
    return 0;
  }
  if (len >= 7 && data[0] == 0x04 && data[1] == 0x0F) {  // Command Status
    command_busy_.store(false);
    return 0;
  }
  read_calls(data, len, [](const Call &call) {
    if (call.kind == CallKind::LE_UNDIRECTED && !call.gamepad) {
      // Phones, watches and sensors: far too many to queue
      portENTER_CRITICAL(&extra_lock_);
      bool wanted = extra_shared_.contains(call.addr);
      portEXIT_CRITICAL(&extra_lock_);
      if (!wanted)
        return;
    }
    xQueueSend(call_queue_, &call, 0);
  });
  return 0;
}

void ControllerWake::queue_(uint16_t opcode, std::initializer_list<uint8_t> params) {
  if (this->commands_.size() >= 32)
    return;  // the radio has stopped answering
  HciCommand cmd{};
  cmd.opcode = opcode;
  for (uint8_t b : params)
    cmd.params[cmd.len++] = b;
  this->commands_.push_back(cmd);
}

// One command at a time: the next goes out when the radio has answered
void ControllerWake::send_next_() {
  if (this->commands_.empty())
    return;
  if (command_busy_.load() && millis() - this->command_sent_ < COMMAND_TIMEOUT_MS)
    return;
  if (!esp_vhci_host_check_send_available())
    return;
  const HciCommand &cmd = this->commands_.front();
  uint8_t buf[4 + sizeof(cmd.params)];
  buf[0] = 0x01;  // HCI command packet
  buf[1] = cmd.opcode & 0xFF;
  buf[2] = cmd.opcode >> 8;
  buf[3] = cmd.len;
  memcpy(buf + 4, cmd.params, cmd.len);
  this->command_sent_ = millis();
  command_busy_.store(true);
  esp_vhci_host_send_packet(buf, 4 + cmd.len);
  this->commands_.pop_front();
}

void ControllerWake::set_page_scan_(bool on) {
  this->queue_(HCI_WRITE_SCAN_ENABLE, {(uint8_t) (on ? 0x02 : 0x00)});  // page scan only, never discoverable
  this->page_scan_ = on;
  this->listening_sensor_->publish_state(on);
  ESP_LOGI(TAG, "Listening %s", on ? "on" : "off");
}

void ControllerWake::set_le_scan_(bool on) {
  this->queue_(HCI_LE_SET_SCAN_ENABLE, {(uint8_t) (on ? 0x01 : 0x00), 0x00});
  this->le_scan_ = on;
}

bool ControllerWake::bt_start_() {
  // Answer to the PC's Bluetooth address
  if (esp_iface_mac_addr_set(this->pc_mac_, ESP_MAC_BT) != ESP_OK) {
    ESP_LOGE(TAG, "Failed to set the Bluetooth address");
    return false;
  }
  esp_bt_controller_config_t cfg = BT_CONTROLLER_INIT_CONFIG_DEFAULT();
  if (esp_bt_controller_init(&cfg) != ESP_OK || esp_bt_controller_enable(ESP_BT_MODE_BTDM) != ESP_OK) {
    ESP_LOGE(TAG, "Bluetooth failed to start");
    return false;
  }
  static const esp_vhci_host_callback_t CALLBACKS = {on_send_available_, on_hci_packet_};
  if (esp_vhci_host_register_callback(&CALLBACKS) != ESP_OK)
    return false;

  this->queue_(HCI_RESET);
  // The default events, plus LE Meta (bit 61) for the LE pads
  this->queue_(HCI_SET_EVENT_MASK, {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0x1F, 0x00, 0x20});
  this->queue_(HCI_WRITE_PAGE_SCAN_TYPE, {0x01});  // interlaced
  // Every 640 ms for 22.5 ms, in 0.625 ms slots
  this->queue_(HCI_WRITE_PAGE_SCAN_ACTIVITY, {0x00, 0x04, 0x24, 0x00});
  // Passive (never transmits), every 100 ms for 25 ms, own address = the PC's, accept all
  this->queue_(HCI_LE_SET_SCAN_PARAMS, {0x00, 0xA0, 0x00, 0x28, 0x00, 0x00, 0x00});
  return true;
}

void ControllerWake::setup() {
  call_queue_ = xQueueCreate(16, sizeof(Call));
  this->listening_sensor_->publish_state(false);
  this->pc_online_sensor_->publish_state(false);
  this->checked_mac_ = this->pc_mac_text_->state;
  if (call_queue_ == nullptr || !parse_mac(this->checked_mac_, this->pc_mac_))
    return;
  if (!this->bt_start_()) {
    this->bt_failed_ = true;
    this->status_set_error(LOG_STR("Bluetooth failed to start"));
    return;
  }
  this->bt_ready_ = true;
}

void ControllerWake::dump_config() {
  ESP_LOGCONFIG(TAG, "Controller Wake:\n  Bluetooth: %s",
                this->bt_ready_ ? "ready" : (this->bt_failed_ ? "failed to start" : "waiting for the PC's address"));
}

// Holds only ever extend
void ControllerWake::hold_for_(float seconds) {
  if (std::isnan(seconds) || seconds <= 0)
    return;
  uint32_t until = millis() + (uint32_t) (seconds * 1000);
  if (!this->hold_active_ || (int32_t) (until - this->hold_until_) > 0)
    this->hold_until_ = until;
  this->hold_active_ = true;
}

bool ControllerWake::holding_() const {
  return this->hold_active_ && (int32_t) (millis() - this->hold_until_) < 0;
}

void ControllerWake::check_settings_() {
  if (this->extra_text_->state != this->checked_extra_) {
    this->checked_extra_ = this->extra_text_->state;
    this->extra_ = parse_list(this->checked_extra_);
    portENTER_CRITICAL(&extra_lock_);
    extra_shared_ = this->extra_;
    portEXIT_CRITICAL(&extra_lock_);
  }
  if (this->ignored_text_->state != this->checked_ignored_) {
    this->checked_ignored_ = this->ignored_text_->state;
    this->ignored_ = parse_list(this->checked_ignored_);
  }
  // The address is fixed when Bluetooth starts, so a new one needs a restart
  if (this->pc_mac_text_->state != this->checked_mac_) {
    this->checked_mac_ = this->pc_mac_text_->state;
    uint8_t mac[6];
    if (parse_mac(this->checked_mac_, mac) && !this->reboot_pending_ &&
        (!this->bt_ready_ || memcmp(mac, this->pc_mac_, 6) != 0)) {
      this->reboot_pending_ = true;
      this->set_timeout(2000, []() { App.safe_reboot(); });
    }
  }
}

void ControllerWake::loop() {
  this->check_settings_();
  this->update_status_();
  if (!this->bt_ready_)
    return;

  this->update_pc_online_();
  if (this->hold_active_ && !this->holding_())
    this->hold_active_ = false;

  const bool active =
      this->enabled_switch_->state && this->pc_known_ && !this->pc_online_ && !this->holding_();
  if (active != this->page_scan_)
    this->set_page_scan_(active);
  // LE keeps listening through a hold: it has to notice pads that are still
  // calling from before, so they aren't taken for a new press afterwards.
  const bool le = this->enabled_switch_->state && this->pc_known_ && !this->pc_online_;
  if (le != this->le_scan_)
    this->set_le_scan_(le);
  if (this->rearm_pending_ && (int32_t) (millis() - this->rearm_at_) >= 0) {
    this->rearm_pending_ = false;
    if (this->le_scan_) {
      this->set_le_scan_(false);
      this->set_le_scan_(true);
    }
  }

  Call call;
  while (xQueueReceive(call_queue_, &call, 0) == pdTRUE)
    this->handle_call_(call);

  uint32_t error = command_error_.exchange(0);
  if (error != 0)
    ESP_LOGW(TAG, "Radio refused command 0x%04X (0x%02X)", (unsigned) (error >> 8), (unsigned) (error & 0xFF));
  this->send_next_();
}

void ControllerWake::handle_call_(const Call &call) {
  if (call.kind == CallKind::CLASSIC) {
    // 0x0F: rejected due to unacceptable address. The pad's pairing is untouched.
    this->queue_(HCI_REJECT_CONNECTION, {call.addr[0], call.addr[1], call.addr[2], call.addr[3], call.addr[4],
                                         call.addr[5], 0x0F});
  } else if (!this->rearm_pending_) {
    this->rearm_pending_ = true;
    this->rearm_at_ = millis() + LE_REARM_MS;
  }

  const char *kind = call.kind == CallKind::CLASSIC ? (call.gamepad ? "gamepad" : "not a gamepad")
                     : call.kind == CallKind::LE_DIRECTED ? "LE, calling this PC"
                                                          : "LE gamepad nearby";
  std::string label = format_hci_addr(call.addr) + " (" + kind + ")";
  if (label != this->last_call_) {
    this->last_call_ = label;
    this->last_call_sensor_->publish_state(label);
    ESP_LOGD(TAG, "Heard %s", label.c_str());
  }

  if (!this->filter_.is_press(call, millis(), this->page_scan_, this->extra_, this->ignored_))
    return;
  ESP_LOGI(TAG, "Controller turned on: %s", label.c_str());
  this->press_event_->trigger("press");
  this->hold_for_(this->pause_number_->state);
}

void ControllerWake::update_pc_online_() {
  if (this->pc_ip_text_->state != this->checked_ip_) {
    this->checked_ip_ = this->pc_ip_text_->state;
    this->ip_valid_ = !this->checked_ip_.empty() && ipaddr_aton(this->checked_ip_.c_str(), &this->ip_);
    this->known_since_ = 0;
    last_ping_ok_.store(0);
  }
  const uint32_t now = millis();
  const bool can_ping =
      this->ip_valid_ && wifi::global_wifi_component != nullptr && wifi::global_wifi_component->is_connected();
  if (!can_ping) {
    // The PC may well be on, so don't answer in its place
    this->known_since_ = 0;
    this->pc_known_ = false;
    return;
  }
  if (this->known_since_ == 0)
    this->known_since_ = now | 1;
  if (now - this->last_ping_sent_ >= PING_PERIOD_MS) {
    this->last_ping_sent_ = now;
    this->ping_(this->ip_);
  }
  const uint32_t last_ok = last_ping_ok_.load();
  const bool online = last_ok != 0 && now - last_ok < PC_OFFLINE_AFTER_MS;
  // Only call it off after a full run of unanswered pings
  this->pc_known_ = online || now - this->known_since_ >= PC_OFFLINE_AFTER_MS;
  if (!this->pc_known_ || online == this->pc_online_)
    return;
  if (!online)
    this->hold_for_(this->guard_number_->state);  // pads try to reconnect when the PC goes to sleep
  this->pc_online_ = online;
  this->pc_online_sensor_->publish_state(online);
  ESP_LOGI(TAG, "PC %s", online ? "online" : "offline");
}

void ControllerWake::update_status_() {
  std::string status;
  if (this->bt_failed_) {
    status = "Bluetooth failed to start";
  } else if (!this->bt_ready_) {
    status = this->checked_mac_.empty() ? "Enter the PC's Bluetooth address" : "Check the PC's Bluetooth address";
    if (this->reboot_pending_)
      status = "Restarting";
  } else if (!this->ip_valid_) {
    status = "Enter the PC's IP address";
  } else if (!this->enabled_switch_->state) {
    status = "Switched off";
  } else if (!this->pc_known_) {
    status = "Checking the PC";
  } else if (this->pc_online_) {
    status = "PC is on";
  } else {
    status = this->holding_() ? "Waiting a moment" : "Listening for controllers";
  }
  if (status != this->status_) {
    this->status_ = status;
    this->status_sensor_->publish_state(status);
  }
}

void ControllerWake::ping_(const ip_addr_t &target) {
  if (!ping_done_.load())
    return;
  esp_ping_config_t cfg = ESP_PING_DEFAULT_CONFIG();
  cfg.target_addr = target;
  cfg.count = 1;
  cfg.timeout_ms = 1000;
  esp_ping_callbacks_t cbs = {};
  cbs.on_ping_success = [](esp_ping_handle_t, void *) { last_ping_ok_.store(millis() | 1); };
  cbs.on_ping_end = [](esp_ping_handle_t hdl, void *) {
    esp_ping_delete_session(hdl);
    ping_done_.store(true);
  };
  esp_ping_handle_t hdl;
  if (esp_ping_new_session(&cfg, &cbs, &hdl) != ESP_OK)
    return;
  ping_done_.store(false);
  if (esp_ping_start(hdl) != ESP_OK) {
    esp_ping_delete_session(hdl);
    ping_done_.store(true);
  }
}

}  // namespace controller_wake
}  // namespace esphome
