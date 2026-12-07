"""Resize party doodles/stickers to display size (2x retina cap) and recompress PNGs."""
from __future__ import annotations

import os
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "images"

# Largest on-page display is ~160px (xl); 256px is enough for 2x retina with headroom.
MAX_EDGE = 256


def squeeze(path: Path) -> None:
    before = path.stat().st_size
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    edge = max(w, h)
    if edge > MAX_EDGE:
        scale = MAX_EDGE / edge
        nw = max(1, int(round(w * scale)))
        nh = max(1, int(round(h * scale)))
        im = im.resize((nw, nh), Image.LANCZOS)
    im.save(path, optimize=True)
    after = path.stat().st_size
    print(f"{path.relative_to(ROOT)} {w}x{h} -> {im.size[0]}x{im.size[1]}  {before // 1024}KB -> {after // 1024}KB")


def main() -> None:
    targets: list[Path] = []
    for folder in ("doodles", "stickers"):
        d = PUBLIC / folder
        if d.is_dir():
            targets.extend(sorted(d.glob("*.png")))
    pin = PUBLIC / "pin.png"
    if pin.is_file():
        targets.append(pin)

    for path in targets:
        squeeze(path)


if __name__ == "__main__":
    main()