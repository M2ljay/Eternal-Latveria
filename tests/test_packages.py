"""Settings that Home Assistant drops when it merges packages."""

from pathlib import Path

PACKAGES = Path(__file__).parent.parent / "homeassistant/packages"


def test_no_empty_selectors():
    """`selector: {text: {}}` loses its type in a package, which disables the
    script. `selector: {text: }` keeps it."""
    bad = [
        f"{path.name}:{number}"
        for path in PACKAGES.glob("*.yaml")
        for number, line in enumerate(path.read_text().splitlines(), 1)
        if "selector:" in line and "{}" in line
    ]
    assert bad == []


def test_core_anywhere_never_reaches_a_lock_the_garage_or_the_alarm():
    """Ask Core from anywhere (core_anywhere.yaml) sends only Core's own asks: never a lock, cover or alarm action, and
    never request_unlock or the phone confirm. Those stay on the phone (security.yaml, core_hub.yaml)."""
    text = (PACKAGES / "core_anywhere.yaml").read_text()
    code = "\n".join(line for line in text.splitlines() if not line.lstrip().startswith("#"))
    for word in ("lock.", "cover.", "alarm_control_panel", "request_unlock", "core_phone_confirm", "unlock", "garage", "disarm"):
        assert word not in code, word
