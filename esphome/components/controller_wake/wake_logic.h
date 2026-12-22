#pragma once
// The parts of controller_wake that don't touch the hardware: reading Bluetooth
// events and deciding what counts as "a controller was just turned on". Kept
// free of ESPHome and ESP-IDF so tests/ can run it on any computer.

#include <cstdint>
#include <cstring>
#include <string>
#include <vector>

namespace esphome {
namespace controller_wake {

enum class CallKind : uint8_t {
  CLASSIC,        // paged the PC's address (DualSense, DualShock 4, Switch-style pads)
  LE_DIRECTED,    // advertised straight at the PC's address (paired Bluetooth LE pads)
  LE_UNDIRECTED,  // advertised to everyone; only counts for addresses on the extra list
};

struct Call {
  CallKind kind;
  uint8_t addr[6];  // HCI byte order (reversed)
  uint32_t cod;     // Class of Device, Classic only
  bool gamepad;     // looks like a gamepad
};

static const int MAX_LIST = 8;

struct AddressList {
  uint8_t addr[MAX_LIST][6]{};
  int count{0};
  bool contains(const uint8_t *a) const {
    for (int i = 0; i < this->count; i++) {
      if (memcmp(this->addr[i], a, 6) == 0)
        return true;
    }
    return false;
  }
};

inline int hex_value(char c) {
  if (c >= '0' && c <= '9')
    return c - '0';
  if (c >= 'a' && c <= 'f')
    return c - 'a' + 10;
  if (c >= 'A' && c <= 'F')
    return c - 'A' + 10;
  return -1;
}

// "AA:BB:CC:DD:EE:FF" (':' or '-', any case) -> 6 bytes in display order
inline bool parse_mac(const std::string &s, uint8_t *out) {
  if (s.size() != 17)
    return false;
  for (int i = 0; i < 6; i++) {
    if (i > 0 && s[i * 3 - 1] != ':' && s[i * 3 - 1] != '-')
      return false;
    int hi = hex_value(s[i * 3]), lo = hex_value(s[i * 3 + 1]);
    if (hi < 0 || lo < 0)
      return false;
    out[i] = (hi << 4) | lo;
  }
  return true;
}

inline std::string format_hci_addr(const uint8_t *a) {
  static const char *const HEX = "0123456789ABCDEF";
  std::string s;
  for (int i = 5; i >= 0; i--) {
    s += HEX[a[i] >> 4];
    s += HEX[a[i] & 0x0F];
    if (i > 0)
      s += ':';
  }
  return s;
}

// Comma- or space-separated addresses. Anything unreadable is skipped.
inline AddressList parse_list(const std::string &text) {
  AddressList list;
  size_t i = 0;
  while (i < text.size() && list.count < MAX_LIST) {
    size_t end = text.find_first_of(", ;", i);
    if (end == std::string::npos)
      end = text.size();
    uint8_t mac[6];
    if (parse_mac(text.substr(i, end - i), mac)) {
      for (int b = 0; b < 6; b++)
        list.addr[list.count][b] = mac[5 - b];
      list.count++;
    }
    i = end + 1;
  }
  return list;
}

// Major class Peripheral, minor type joystick or gamepad (DualSense: 0x002508)
inline bool cod_is_gamepad(uint32_t cod) {
  uint8_t major = (cod >> 8) & 0x1F;
  uint8_t minor = (cod >> 2) & 0x0F;
  return major == 0x05 && (minor == 0x01 || minor == 0x02);
}

// Appearance 0x03C3 joystick or 0x03C4 gamepad
inline bool adv_is_gamepad(const uint8_t *ad, uint8_t len) {
  int i = 0;
  while (i + 1 < len) {
    uint8_t l = ad[i];
    if (l == 0 || i + 1 + l > len)
      return false;
    if (ad[i + 1] == 0x19 && l == 3) {
      uint16_t appearance = ad[i + 2] | (ad[i + 3] << 8);
      return appearance == 0x03C3 || appearance == 0x03C4;
    }
    i += 1 + l;
  }
  return false;
}

// Reads one HCI event packet (starting with the 0x04 type byte) and calls
// on_call(Call) for every device that is calling. Never reads past len.
template<typename F> void read_calls(const uint8_t *data, uint16_t len, F on_call) {
  if (len < 3 || data[0] != 0x04 || len < 3 + data[2])
    return;
  const uint8_t event = data[1], plen = data[2];
  const uint8_t *p = data + 3;

  // Connection Request: addr[6], class[3], link type
  if (event == 0x04 && plen >= 10) {
    Call call{};
    call.kind = CallKind::CLASSIC;
    memcpy(call.addr, p, 6);
    call.cod = p[6] | (p[7] << 8) | ((uint32_t) p[8] << 16);
    call.gamepad = cod_is_gamepad(call.cod);
    on_call(call);
    return;
  }
  // LE Meta, Advertising Report: count, then per report
  // event type, address type, addr[6], data length, data, rssi
  if (event == 0x3E && plen >= 2 && p[0] == 0x02) {
    int off = 2;
    for (int r = 0; r < p[1]; r++) {
      if (off + 9 > plen)
        return;
      uint8_t dlen = p[off + 8];
      if (off + 10 + dlen > plen)
        return;
      Call call{};
      // The radio only passes on directed adverts that are aimed at its own
      // address, which here is the PC's.
      call.kind = p[off] == 0x01 ? CallKind::LE_DIRECTED : CallKind::LE_UNDIRECTED;
      memcpy(call.addr, p + off + 2, 6);
      call.gamepad = call.kind == CallKind::LE_DIRECTED || adv_is_gamepad(p + off + 9, dlen);
      on_call(call);
      off += 10 + dlen;
    }
  }
}

// Decides which calls are a controller being turned on.
//
// A pad that loses the PC (it went to sleep) keeps calling for a while: some
// Bluetooth LE pads for over two minutes. So a call only counts as a press when
// that pad has been quiet first, and never while `active` is false.
class PressFilter {
 public:
  static const uint32_t CLASSIC_QUIET_MS = 5000;
  static const uint32_t LE_QUIET_MS = 20000;

  bool is_press(const Call &call, uint32_t now, bool active, const AddressList &extra, const AddressList &ignored) {
    const bool rising = this->mark_(call, now);
    if (!active || !rising || ignored.contains(call.addr))
      return false;
    switch (call.kind) {
      case CallKind::CLASSIC:
        return call.gamepad || extra.contains(call.addr);
      case CallKind::LE_DIRECTED:
        return true;
      case CallKind::LE_UNDIRECTED:
        return extra.contains(call.addr);
    }
    return false;
  }

 protected:
  struct Seen {
    uint8_t addr[6];
    uint32_t at;
  };

  // True when this address had been quiet long enough
  bool mark_(const Call &call, uint32_t now) {
    const uint32_t quiet = call.kind == CallKind::CLASSIC ? CLASSIC_QUIET_MS : LE_QUIET_MS;
    Seen *oldest = nullptr;
    for (auto &s : this->seen_) {
      if (memcmp(s.addr, call.addr, 6) == 0) {
        bool rising = now - s.at >= quiet;
        s.at = now;
        return rising;
      }
      if (oldest == nullptr || now - s.at > now - oldest->at)
        oldest = &s;
    }
    if (this->seen_.size() < 16) {
      Seen s;
      memcpy(s.addr, call.addr, 6);
      s.at = now;
      this->seen_.push_back(s);
    } else {
      memcpy(oldest->addr, call.addr, 6);
      oldest->at = now;
    }
    return true;
  }

  std::vector<Seen> seen_;
};

}  // namespace controller_wake
}  // namespace esphome
