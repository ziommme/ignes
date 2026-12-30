import os
from PIL import Image, ImageDraw, ImageFilter

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_RES = os.path.join(BASE_DIR, "res")
PREVIEW_PATH = os.path.join(os.path.dirname(BASE_DIR), "assets", "branding", "z_logo_preview.png")


def make_z_icon(size=512):
    # Supersample 2x for crisp anti-aliased edges
    S = size * 2
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Obsidian diagonal gradient background with subtle electric-blue corner glow
    grad = Image.new("RGBA", (S, S), (0, 0, 0, 255))
    gpx = grad.load()
    for y in range(S):
        for x in range(S):
            t = (x + y) / (2.0 * S)
            r = int(25 * (1 - t) + 7 * t)
            g = int(29 * (1 - t) + 9 * t)
            b = int(38 * (1 - t) + 14 * t)
            dx = (x / S) - 0.78
            dy = (y / S) - 0.78
            glow = max(0.0, 1.0 - (dx * dx + dy * dy) / 0.24) ** 2
            r = min(255, int(r + glow * 10))
            g = min(255, int(g + glow * 80))
            b = min(255, int(b + glow * 165))
            gpx[x, y] = (r, g, b, 255)

    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.23), fill=255)
    img.paste(grad, (0, 0), mask)

    # Metallic inner bezel ring
    inset = int(S * 0.042)
    draw.rounded_rectangle(
        [inset, inset, S - inset, S - inset],
        radius=int(S * 0.195),
        outline=(110, 122, 146, 115),
        width=max(4, int(S * 0.016)),
    )

    # Bold geometric Z built from 3 exact non-crossing polygons
    xL, xR = int(S * 0.24), int(S * 0.76)
    yT, yB = int(S * 0.25), int(S * 0.75)
    bar = int(S * 0.11)
    diag_w = int(S * 0.145)

    z_mask = Image.new("L", (S, S), 0)
    zd = ImageDraw.Draw(z_mask)
    zd.rectangle([xL, yT, xR, yT + bar], fill=255)
    zd.rectangle([xL, yB - bar, xR, yB], fill=255)
    zd.polygon([
        (xR - diag_w, yT + bar - 2),
        (xR,          yT + bar - 2),
        (xL + diag_w, yB - bar + 2),
        (xL,          yB - bar + 2),
    ], fill=255)

    # Electric-blue backlight halo
    glow_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    glow_layer.paste((10, 132, 255, 190), (0, 0), z_mask)
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=S * 0.042))
    img = Image.alpha_composite(img, glow_layer)

    # Metallic silver-to-electric-blue Z fill
    z_fill = Image.new("RGBA", (S, S), (0, 0, 0, 255))
    zpx = z_fill.load()
    for y in range(S):
        for x in range(S):
            t = max(0.0, min(1.0, (x * 0.45 + y * 0.55) / S))
            if t < 0.52:
                k = t / 0.52
                r = int(252 * (1 - k) + 205 * k)
                g = int(253 * (1 - k) + 214 * k)
                b = int(255 * (1 - k) + 228 * k)
            else:
                k = (t - 0.52) / 0.48
                r = int(205 * (1 - k) + 10 * k)
                g = int(214 * (1 - k) + 132 * k)
                b = int(228 * (1 - k) + 255 * k)
            zpx[x, y] = (r, g, b, 255)

    img.paste(z_fill, (0, 0), z_mask)

    # Crisp specular highlight along top edge of Z
    hi = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(hi).line(
        [(xL + 8, yT + 5), (xR - 8, yT + 5)],
        fill=(255, 255, 255, 160),
        width=max(3, S // 180),
    )
    img = Image.alpha_composite(img, hi)
    return img.resize((size, size), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    master = make_z_icon(512)
    os.makedirs(os.path.dirname(PREVIEW_PATH), exist_ok=True)
    master.save(PREVIEW_PATH)

    densities = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, sz in densities.items():
        d = os.path.join(OUT_RES, folder)
        os.makedirs(d, exist_ok=True)
        master.resize((sz, sz), Image.Resampling.LANCZOS).save(os.path.join(d, "ic_launcher.png"))

    print("Generated Ignes Z logo icons across all 5 mipmap densities + preview:", PREVIEW_PATH)
