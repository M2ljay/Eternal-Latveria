"""Hears a game controller calling a sleeping PC. Original ESP32 only."""

import esphome.codegen as cg
from esphome.components import binary_sensor, event, number, switch, text, text_sensor
from esphome.components.esp32 import (
    VARIANT_ESP32,
    add_idf_sdkconfig_option,
    only_on_variant,
    request_bluetooth,
    request_software_coexistence,
)
import esphome.config_validation as cv
from esphome.const import CONF_ID

DEPENDENCIES = ["esp32", "wifi"]

controller_wake_ns = cg.esphome_ns.namespace("controller_wake")
ControllerWake = controller_wake_ns.class_("ControllerWake", cg.Component)

_ENTITIES = {
    "pc_mac_text": text.Text,
    "pc_ip_text": text.Text,
    "extra_text": text.Text,
    "ignored_text": text.Text,
    "enabled_switch": switch.Switch,
    "pause_number": number.Number,
    "guard_number": number.Number,
    "press_event": event.Event,
    "listening_sensor": binary_sensor.BinarySensor,
    "pc_online_sensor": binary_sensor.BinarySensor,
    "last_call_sensor": text_sensor.TextSensor,
    "status_sensor": text_sensor.TextSensor,
}

CONFIG_SCHEMA = cv.All(
    cv.Schema(
        {
            cv.GenerateID(): cv.declare_id(ControllerWake),
            **{cv.Required(key): cv.use_id(kind) for key, kind in _ENTITIES.items()},
        }
    ).extend(cv.COMPONENT_SCHEMA),
    cv.only_with_framework("esp-idf"),
    only_on_variant(supported=[VARIANT_ESP32]),
)


async def to_code(config):
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
    for key in _ENTITIES:
        entity = await cg.get_variable(config[key])
        cg.add(getattr(var, f"set_{key}")(entity))

    # The bare radio, both kinds of Bluetooth, no Bluetooth stack on top
    request_bluetooth()
    request_software_coexistence()
    add_idf_sdkconfig_option("CONFIG_BT_ENABLED", True)
    add_idf_sdkconfig_option("CONFIG_BT_CONTROLLER_ONLY", True)
    add_idf_sdkconfig_option("CONFIG_BTDM_CTRL_MODE_BTDM", True)
