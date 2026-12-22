// Runs the listener's decisions on an ordinary computer:
//   g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined -o /tmp/t tests/test_wake_logic.cpp && /tmp/t
#include "../components/controller_wake/wake_logic.h"

#include <cstdio>
#include <cstdlib>

using namespace esphome::controller_wake;

static int checks = 0;
#define CHECK(x) \
  do { \
    checks++; \
    if (!(x)) { \
      printf("FAILED line %d: %s\n", __LINE__, #x); \
      return 1; \
    } \
  } while (0)

static std::vector<Call> calls(std::vector<uint8_t> packet) {
  // Copied to an exact-size heap block so the sanitizer catches any overread
  uint8_t *exact = (uint8_t *) malloc(packet.size());
  if (!packet.empty())
    memcpy(exact, packet.data(), packet.size());
  std::vector<Call> out;
  read_calls(exact, packet.size(), [&](const Call &c) { out.push_back(c); });
  free(exact);
  return out;
}

int main() {
  // Placeholder addresses, last byte first as the radio sends them
  const std::vector<uint8_t> dualsense = {0x04, 0x04, 0x0A, 0x66, 0x55, 0x44, 0x33, 0x22, 0x11, 0x08, 0x25, 0x00, 0x01};
  const std::vector<uint8_t> headset = {0x04, 0x04, 0x0A, 0x01, 0x55, 0x44, 0x33, 0x22, 0x11, 0x04, 0x04, 0x24, 0x01};
  const std::vector<uint8_t> xbox_direct = {0x04, 0x3E, 0x0C, 0x02, 0x01, 0x01, 0x00, 0xFF,
                                            0xEE, 0xDD, 0xCC, 0xBB, 0xAA, 0x00, 0xC8};
  const std::vector<uint8_t> xbox_open = {0x04, 0x3E, 0x13, 0x02, 0x01, 0x00, 0x00, 0xFF, 0xEE, 0xDD, 0xCC,
                                          0xBB, 0xAA, 0x07, 0x02, 0x01, 0x06, 0x03, 0x19, 0xC4, 0x03, 0xC8};
  const std::vector<uint8_t> two_reports = {0x04, 0x3E, 0x19, 0x02, 0x02, 0x03, 0x01, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x03,
                                            0x02, 0x01, 0x06, 0xC0, 0x01, 0x00, 0xFF, 0xEE, 0xDD, 0xCC, 0xBB, 0xAA, 0x00, 0xC8};

  auto c = calls(dualsense);
  CHECK(c.size() == 1 && c[0].kind == CallKind::CLASSIC && c[0].gamepad);
  CHECK(format_hci_addr(c[0].addr) == "11:22:33:44:55:66" && c[0].cod == 0x002508);
  const Call ds = c[0];
  c = calls(headset);
  CHECK(c.size() == 1 && !c[0].gamepad);
  const Call hs = c[0];
  c = calls(xbox_direct);
  CHECK(c.size() == 1 && c[0].kind == CallKind::LE_DIRECTED);
  CHECK(format_hci_addr(c[0].addr) == "AA:BB:CC:DD:EE:FF");
  const Call xb = c[0];
  c = calls(xbox_open);
  CHECK(c.size() == 1 && c[0].kind == CallKind::LE_UNDIRECTED && c[0].gamepad);
  const Call xo = c[0];
  c = calls(two_reports);
  CHECK(c.size() == 2 && !c[0].gamepad && c[1].kind == CallKind::LE_DIRECTED);

  // Cut short at every length, and with every length byte: nothing may read past the end
  for (const auto &packet : {dualsense, headset, xbox_direct, xbox_open, two_reports}) {
    for (size_t n = 0; n < packet.size(); n++)
      calls(std::vector<uint8_t>(packet.begin(), packet.begin() + n));
    for (size_t at = 0; at < packet.size(); at++) {
      for (int v = 0; v < 256; v++) {
        auto bad = packet;
        bad[at] = v;
        calls(bad);
      }
    }
  }
  checks++;

  // Lists
  AddressList list = parse_list("AA:BB:CC:DD:EE:FF, 11-22-33-44-55-66 nonsense,");
  CHECK(list.count == 2 && list.contains(xb.addr) && list.contains(ds.addr) && !list.contains(hs.addr));
  CHECK(parse_list("").count == 0);
  uint8_t mac[6];
  CHECK(!parse_mac("AA:BB:CC:DD:EE:F", mac) && !parse_mac("AA:BB:CC:DD:EE:GG", mac));

  const AddressList none;
  {  // One press counts once, however many times the pad calls
    PressFilter f;
    CHECK(f.is_press(ds, 100000, true, none, none));
    CHECK(!f.is_press(ds, 101000, true, none, none));
    CHECK(!f.is_press(ds, 105000, true, none, none));
    CHECK(f.is_press(ds, 111000, true, none, none));  // turned on again later
  }
  {  // The PC falls asleep under an Xbox pad that keeps calling for two minutes
    PressFilter f;
    uint32_t t = 500000;
    for (; t < 530000; t += 1000)
      CHECK(!f.is_press(xb, t, false, none, none));  // during the pause
    for (; t < 640000; t += 1000)
      CHECK(!f.is_press(xb, t, true, none, none));  // after it, still the same call
    CHECK(f.is_press(xb, t + 25000, true, none, none));  // picked up again
  }
  {  // Headsets, ignored pads and strangers' pads don't count
    PressFilter f;
    CHECK(!f.is_press(hs, 1000, true, none, none));
    CHECK(!f.is_press(xb, 1000, true, none, list));
    CHECK(!f.is_press(xo, 90000, true, none, none));
    CHECK(f.is_press(xo, 190000, true, list, none));  // unless on the extra list
  }
  {  // Clock wrap after 49 days, and more devices than there are slots
    PressFilter f;
    CHECK(f.is_press(ds, 0xFFFFFF00u, true, none, none));
    CHECK(!f.is_press(ds, 0x00000200u, true, none, none));
    CHECK(f.is_press(ds, 0x00004000u, true, none, none));
    for (int i = 0; i < 40; i++) {
      Call other = xb;
      other.addr[0] = i;
      CHECK(f.is_press(other, 0x00005000u + i, true, none, none));
    }
  }
  printf("%d checks passed\n", checks);
  return 0;
}
