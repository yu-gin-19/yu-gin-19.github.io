"""
OGP画像生成: vi/ogp.png（ベトナム語版LP）専用スクリプト

背景・フォント探索・配色は scripts/generate-ogp-switch-timing.py を再利用し、文言だけを変える。

使い方:
    python scripts/generate-ogp-vi.py
"""

import importlib.util
import os

from PIL import Image, ImageDraw

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_PATH = os.path.join(os.path.dirname(SCRIPTS_DIR), "vi", "ogp.png")

spec = importlib.util.spec_from_file_location(
    "ogp_base", os.path.join(SCRIPTS_DIR, "generate-ogp-switch-timing.py")
)
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)


def main():
    img = Image.open(base.BG_A_PATH).convert("RGB")
    draw = ImageDraw.Draw(img)

    # 上部枠：ブランド名（日本語表記を維持し、「損しない」だけマゼンタ）
    before, after = base.BRAND_LABEL.split(base.BRAND_HIGHLIGHT)
    f_brand = base.font(54)
    x = 71 + ((1016 - 71) - base.text_w(draw, base.BRAND_LABEL, f_brand)) // 2
    bb = draw.textbbox((0, 0), base.BRAND_LABEL, font=f_brand)
    y = (92 + 227) // 2 - (bb[3] - bb[1]) // 2 - bb[1]
    base.draw_segments(
        draw, x, y, [(before, "white"), (base.BRAND_HIGHLIGHT, "magenta"), (after, "white")], f_brand
    )

    mid = "Giữ nguyên số điện thoại"
    draw.text((72, 285), mid, font=base.fit_font(draw, mid, 940, 60, 30), fill=base.COLOR_WHITE)

    big = "Chuyển sang Rakuten Mobile"
    draw.text((66, 440), big, font=base.fit_font(draw, big, 1200, 140, 72), fill=base.COLOR_WHITE)

    band = "Hướng dẫn bằng tiếng Việt"
    f_band = base.fit_font(draw, band, 900, 58, 30)
    bb = draw.textbbox((0, 0), band, font=f_band)
    draw.text(
        (110, (679 + 811) // 2 - (bb[3] - bb[1]) // 2 - bb[1]), band, font=f_band, fill=base.COLOR_NAVY_TEXT
    )

    draw.text((72, 838), "Quảng cáo | Trang cá nhân, không phải trang chính thức", font=base.font(28), fill=base.COLOR_NOTE,
              stroke_width=3, stroke_fill=base.COLOR_NOTE_STROKE)

    img = img.resize((base.FINAL_W, base.FINAL_H), Image.LANCZOS)
    img.save(OUT_PATH, optimize=True)
    print(f"[OK] vi/ogp.png ({img.size[0]}x{img.size[1]})")


if __name__ == "__main__":
    main()
