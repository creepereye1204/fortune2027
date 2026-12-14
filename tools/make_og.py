"""Build the local 1200×630 Open Graph image using Pillow and installed fonts."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
NANUM = Path("/usr/share/fonts/truetype/nanum")
NOTO = Path("/usr/share/fonts/opentype/noto")
SIZE = (1200, 630)


def font(directory, filename, size, index=0):
    return ImageFont.truetype(str(directory / filename), size, index=index)


def centered(draw, point, text, face, color):
    width, height = face.getsize(text)
    offset_x, offset_y = face.getoffset(text)
    draw.text(
        (point[0] - (width + offset_x) / 2, point[1] - (height + offset_y) / 2),
        text,
        font=face,
        fill=color,
    )


def diamond(draw, x, y, size, fill):
    draw.polygon([(x, y - size), (x + size, y), (x, y + size), (x - size, y)], fill=fill)


def main():
    image = Image.new("RGB", SIZE)
    draw = ImageDraw.Draw(image)
    for y in range(SIZE[1]):
        amount = y / (SIZE[1] - 1)
        color = tuple(round(a + (b - a) * amount) for a, b in zip((255, 247, 228), (244, 210, 178)))
        draw.line((0, y, SIZE[0], y), fill=color)

    draw.rectangle((29, 29, 1170, 600), outline="#aa5a49", width=2)
    draw.rectangle((39, 39, 1160, 590), outline="#cc936d")
    for x in (39, 1160):
        for y in (39, 590):
            diamond(draw, x, y, 7, "#aa5a49")

    # Render the year seal on a separate layer so its edge can be rotated cleanly.
    seal = Image.new("RGBA", (410, 410))
    marks = ImageDraw.Draw(seal)
    marks.rectangle((24, 24, 386, 386), fill="#942638")
    marks.rectangle((34, 34, 376, 376), outline="#f5c891", width=2)
    hanja = font(NOTO, "NotoSerifCJK-Bold.ttc", 239, index=1)
    centered(marks, (205, 205), "運", hanja, "#fff0ce")
    seal = seal.rotate(7, resample=Image.BICUBIC, expand=True)
    image.paste(seal, (304 - seal.width // 2, 315 - seal.height // 2), seal)
    draw = ImageDraw.Draw(image)

    title = font(NANUM, "NanumSquareRoundEB.ttf", 62)
    subtitle = font(NANUM, "NanumSquareRoundB.ttf", 37)
    centered(draw, (803, 279), "2027 신년운세 카드", title, "#571d23")
    centered(draw, (803, 360), "10초 만에 나오는 나의 한 글자", subtitle, "#6f4336")
    draw.line((601, 419, 1005, 419), fill="#c48663", width=2)
    diamond(draw, 803, 419, 8, "#a44942")
    image.save(str(ROOT / "og.png"), optimize=True)


if __name__ == "__main__":
    main()
