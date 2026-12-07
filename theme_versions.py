import colorsys, re, glob, os

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def rgb_to_hex(rgb):
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(c))) for c in rgb)

def mix(a, b, t):
    ar, ag, ab_ = hex_to_rgb(a); br, bg_, bb = hex_to_rgb(b)
    return rgb_to_hex((ar + (br - ar) * t, ag + (bg_ - ag) * t, ab_ + (bb - ab_) * t))

def lighten(h, amt):
    r, g, b = [c / 255 for c in hex_to_rgb(h)]
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    l = max(0, min(1, l + amt))
    r2, g2, b2 = colorsys.hls_to_rgb(hh, l, s)
    return rgb_to_hex((r2 * 255, g2 * 255, b2 * 255))

def rgbstr(h):
    r, g, b = hex_to_rgb(h)
    return f"{r}, {g}, {b}"

PALETTES = {
 "v2": dict(bg="#000000", surface="#161617", text="#f5f5f7", gray="#86868b",
            accent="#0a84ff", hi=None, label="Apple-style dark + blue"),
 "v3": dict(bg="#2e3440", surface="#3b4252", text="#eceff4", gray="#9aa5b1",
            accent="#a3be8c", hi="#81a1c1", label="Polar Night / Frost White / Aurora Green / Blue"),
 "v4": dict(bg="#2d3a2f", surface="#3c4d3e", text="#fff3e7", gray="#c9a79d",
            accent=lighten("#527553", 0.12), hi=None, label="Cream / Blush / Sage / Forest"),
 "v8": dict(bg="#ffffff", surface="#faf3ec", text="#2d3a2f", gray="#8c7a6e",
            accent="#527553", hi=None, label="Cream / Blush / Sage / Forest on white (v4 x v7)"),
 "v5": dict(bg="#1a1d46", surface="#3b3b5e", text="#f4f0eb", gray="#c6a6a6",
            accent=lighten("#d5b0b0", -0.04), hi=None, label="Off-white / Dusty Rose / Indigo / Navy"),
 "v6": dict(bg="#0e2a44", surface="#123458", text="#edf7bd", gray="#8fb9c4",
            accent=lighten("#4e8d9c", 0.1), hi="#85c79a", label="Navy / Teal / Mint / Pale Yellow-Green"),
 "v7": dict(bg="#ffffff", surface="#f6f5f8", text="#1d1d1f", gray="#86868b",
            accent="#0066cc", hi=None, label="Apple-style light: White / Off White / Almost Black / Apple Blue"),
}

import sys as _sys
_targets = _sys.argv[1:] or list(PALETTES.keys())
for v, p in PALETTES.items():
    if v not in _targets:
        continue
    bg, surface, text, gray, accent = p["bg"], p["surface"], p["text"], p["gray"], p["accent"]
    hi = p["hi"] or accent
    accent_light = lighten(accent, 0.1)
    accent_dark = lighten(accent, -0.14)
    muted = mix(gray, text, 0.45)
    hairline_mid = mix(surface, gray, 0.5)
    hairline_lo = lighten(surface, -0.12)
    accent_tint = lighten(accent, 0.55)

    root = (
        ":root {\n"
        f"  --bg: {bg}; --bg-rgb: {rgbstr(bg)};\n"
        f"  --surface: {surface}; --text: {text}; --gray: {gray}; --muted: {muted};\n"
        f"  --amber: {accent}; --amber-rgb: {rgbstr(accent)};\n"
        f"  --accent-light: {accent_light}; --accent-mid: {accent}; --accent-dark: {accent_dark};\n"
        f"  --accent-tint-rgb: {rgbstr(accent_tint)};\n"
        "  --rule: rgba(138, 138, 133, 0.32);\n"
        "  --head-h: 64px; --tick-h: 32px; --top: calc(var(--head-h) + var(--tick-h));\n"
        "  --pad: clamp(20px, 4vw, 56px);\n"
        "  --bar-h: 0px;\n"
        "  /* Hairline figure theme */\n"
        f"  --hairline-plate: {bg}; --hairline-hi: {hi}; --hairline-edge: {gray}; --hairline-mid: {hairline_mid}; --hairline-lo: {hairline_lo}; --hairline-stroke: 1;\n"
        "}"
    )

    css_path = f"site-{v}/css/site.css"
    css = open(css_path, encoding="utf8").read()
    new_css, n = re.subn(r":root \{.*?\n\}", root, css, count=1, flags=re.S)
    assert n == 1, f"root block not replaced for {v}"
    open(css_path, "w", encoding="utf8").write(new_css)

    for html_path in glob.glob(f"site-{v}/*.html"):
        html = open(html_path, encoding="utf8").read()
        html = html.replace('content="#0a0a0a"', f'content="{bg}"')
        open(html_path, "w", encoding="utf8").write(html)

    print(v, "->", p["label"], "| bg", bg, "accent", accent, "hi", hi)
