"""Crop Pack1 logo PNGs to content bbox → landing/public/images/brand/."""
from __future__ import annotations

import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "images", "brand")
PACK = r"C:\Users\tom-h\Documents\Projets perso\LatinGo\LatinGo_Pack1"

SOURCES = {
    "wordmark-gradient.png": os.path.join(
        PACK, "Logos", "Logo_LatinGo_Blanc", "LatinGO_BetCouleurs.png"
    ),
    "wordmark-white.png": os.path.join(PACK, "Logos", "Logo_LatinGo_Blanc", "LatinGo_B.png"),
    "logo-couple.png": os.path.join(
        PACK, "Logos", "Logo_LatinGo_Blanc", "Logo_LatinGo_Couple_b.png"
    ),
    "logo-couleur.png": os.path.join(
        PACK, "Logos", "Logo_LatinGo_Appli", "LatinGo_Couleur.png"
    ),
    "lockup-full.png": os.path.join(
        PACK, "Logos", "Logo_LatinGo_Appli", "icon-text.png"
    ),
}


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for name, path in SOURCES.items():
        im = Image.open(path).convert("RGBA")
        box = im.getbbox()
        if not box:
            raise RuntimeError(f"No content in {path}")
        im.crop(box).save(os.path.join(OUT, name))
        print(name, im.crop(box).size)


if __name__ == "__main__":
    main()