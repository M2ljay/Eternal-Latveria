#pragma once
// Hears a game controller calling a sleeping PC. Based on dualsense_wake from
// https://github.com/lNikazzzl/esphome-gamepad-wake (MIT, see LICENSE), with
// Bluetooth LE pads (Xbox Series, 8BitDo) added.

#include <atomic>
#include <deque>
#include <string>

#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/semphr.h>

#include "lwip/ip_addr.h"

#include "esphome/components/binary_sensor/binary_sensor.h"
#include "esphome/components/event/event.h"
#include "esphome/components/number/number.h"
#include "esphome/components/switch/switch.h"
#include "esphome/components/text/text.h"
#include "esphome/components/text_sensor/text_sensor.h"
#include "esphome/core/component.h"

#include "wake_logic.h"

namespace esphome {
namespace controller_wake {

struct HciCommand {
  uint16_t opcode;
  uint8_t len;
  uint8_t params[8];
};

class ControllerWake : public Component {
 public:
  void setup() override;
  void loop() override;
  void dump_config() override;
  // After the template entities have restored their values
  float get_setup_priority() const override { return setup_priority::AFTER_WIFI; }

  void set_pc_mac_text(text::Text *t) { this->pc_mac_text_ = t; }
  void set_pc_ip_text(text::Text *t) { this->pc_ip_text_ = t; }
  void set_extra_text(text::Text *t) { this->extra_text_ = t; }
  void set_ignored_text(text::Text *t) { this->ignored_text_ = t; }
  void set_enabled_switch(switch_::Switch *s) { this->enabled_switch_ = s; }
  void set_pause_number(number::Number *n) { this->pause_number_ = n; }
  void set_guard_number(number::Number *n) { this->guard_number_ = n; }
  void set_press_event(event::Event *e) { this->press_event_ = e; }
  void set_listening_sensor(binary_sensor::BinarySensor *s) { this->listening_sensor_ = s; }
  void set_pc_online_sensor(binary_sensor::BinarySensor *s) { this->pc_online_sensor_ = s; }
  void set_last_call_sensor(text_sensor::TextSensor *s) { this->last_call_sensor_ = s; }
  void set_status_sensor(text_sensor::TextSensor *s) { this->status_sensor_ = s; }

 protected:
  bool bt_start_();
  void queue_(uint16_t opcode, std::initializer_list<uint8_t> params = {});
  void send_next_();
  void set_page_scan_(bool on);
  void set_le_scan_(bool on);
  void handle_call_(const Call &call);
  void check_settings_();
  void update_pc_online_();
  void update_status_();
  void ping_(const ip_addr_t &target);
  void hold_for_(float seconds);
  bool holding_() const;

  static void on_send_available_() {}
  static int on_hci_packet_(uint8_t *data, uint16_t len);

  text::Text *pc_mac_text_{nullptr};
  text::Text *pc_ip_text_{nullptr};
  text::Text *extra_text_{nullptr};
  text::Text *ignored_text_{nullptr};
  switch_::Switch *enabled_switch_{nullptr};
  number::Number *pause_number_{nullptr};
  number::Number *guard_number_{nullptr};
  event::Event *press_event_{nullptr};
  binary_sensor::BinarySensor *listening_sensor_{nullptr};
  binary_sensor::BinarySensor *pc_online_sensor_{nullptr};
  text_sensor::TextSensor *last_call_sensor_{nullptr};
  text_sensor::TextSensor *status_sensor_{nullptr};

  uint8_t pc_mac_[6]{};
  std::string checked_mac_;
  std::string checked_ip_;
  std::string checked_extra_;
  std::string checked_ignored_;
  std::string last_call_;
  std::string status_;
  AddressList extra_;
  AddressList ignored_;
  PressFilter filter_;
  std::deque<HciCommand> commands_;

  bool bt_ready_{false};
  bool bt_failed_{false};
  bool reboot_pending_{false};
  bool page_scan_{false};
  bool le_scan_{false};
  bool rearm_pending_{false};
  uint32_t rearm_at_{0};
  uint32_t command_sent_{0};
  bool ip_valid_{false};
  ip_addr_t ip_{};
  bool pc_online_{false};
  bool pc_known_{false};  // false until there is a settled ping result
  uint32_t known_since_{0};
  uint32_t last_ping_sent_{0};
  uint32_t hold_until_{0};
  bool hold_active_{false};

  // Shared with the Bluetooth controller's task
  static QueueHandle_t call_queue_;
  static portMUX_TYPE extra_lock_;
  static AddressList extra_shared_;
  static std::atomic<bool> command_busy_;
  static std::atomic<uint32_t> command_error_;  // opcode << 8 | status
  static std::atomic<uint32_t> last_ping_ok_;
  static std::atomic<bool> ping_done_;
};

}  // namespace controller_wake
}  // namespace esphome
