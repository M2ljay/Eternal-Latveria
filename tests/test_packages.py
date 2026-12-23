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
