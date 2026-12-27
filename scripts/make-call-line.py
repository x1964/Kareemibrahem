"""Generate `src/data/call-lines.ts` — outlined SVG text for the "call me now"
scene (Process.tsx) with its letter dots (nuqat / i-tittles / full stops)
separated into individual paths so the scroll timeline can drop them onto the
letters one by one.

Usage (from repo root, after `npm run build` produced `.next/static/media`):
    python scripts/make-call-line.py

Requires: fonttools, uharfbuzz (pip install fonttools uharfbuzz)
"""

from __future__ import annotations

import glob
import io
import os
import sys

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
from fontTools.pens.qu2cuPen import Qu2CuPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR_FONT = os.path.join(ROOT, "src/app/fonts/thmanyah-serif-display-Bold.woff2")
OUT_FILE = os.path.join(ROOT, "src/data/call-lines.ts")

# (locale, text, direction, weight or None, glyphs needed to find the font)
LINES = [
    ("ar", "ونحط النقط عالحروف.", "rtl", None, None),
    ("en", "and let's dot the i's.", "ltr", 700, "andlet's doti"),
]

# A contour is a dot when it is compact, sits outside every other contour's box
# (that excludes inner counters/holes) and is small relative to the em square.
MAX_DOT_DIM = 0.32
MAX_DOT_AREA = 0.09
PAD = 0.04


def find_en_font(needed: str) -> str:
    candidates = sorted(glob.glob(os.path.join(ROOT, ".next/static/media/*.woff2")))
    for path in candidates:
        try:
            tt = TTFont(path)
            names = {n.nameID: n.toUnicode() for n in tt["name"].names if n.nameID in (1, 2)}
            if "Manrope" not in names.get(1, ""):
                continue
            cmap = tt.getBestCmap() or {}
            if all(ord(ch) in cmap for ch in needed):
                return path
        except Exception:
            continue
    sys.exit("Manrope latin woff2 not found in .next/static/media — run `npm run build` first")


def split_contours(ops):
    contours, cur = [], []
    for op, args in ops:
        if op == "moveTo":
            if cur:
                contours.append(cur)
            cur = [(op, args)]
        elif op in ("lineTo", "curveTo", "closePath"):
            cur.append((op, args))
        elif op == "endPath":
            if cur:
                contours.append(cur)
                cur = []
        elif op == "qCurveTo":
            raise RuntimeError("quadratic segments should have been converted to cubic")
    if cur:
        contours.append(cur)
    return contours


def contour_points(contour, ox, oy):
    pts = []
    for op, args in contour:
        if op in ("moveTo", "lineTo"):
            x, y = args[0]
            pts.append((ox + x, oy + y))
        elif op == "curveTo":
            for x, y in args:
                pts.append((ox + x, oy + y))
    return pts


def bbox(points):
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    return min(xs), min(ys), max(xs), max(ys)


def contained(inner, outer, eps=1.5):
    return (
        inner[0] >= outer[0] - eps
        and inner[1] >= outer[1] - eps
        and inner[2] <= outer[2] + eps
        and inner[3] <= outer[3] + eps
    )


def shape_text(font_path, text, direction, wght, needed):
    tt = TTFont(font_path)
    if "fvar" in tt and wght is not None:
        tt = instantiateVariableFont(tt, {"wght": wght})
    upem = tt["head"].unitsPerEm
    tt.flavor = None
    buf = io.BytesIO()
    tt.save(buf)

    face = hb.Face(buf.getvalue())
    font = hb.Font(face)
    hb.ot_font_set_funcs(font)
    hb_buf = hb.Buffer()
    hb_buf.add_str(text)
    hb_buf.guess_segment_properties()
    hb_buf.direction = direction
    hb.shape(font, hb_buf)

    order = tt.getGlyphOrder()
    glyph_set = tt.getGlyphSet()

    base_contours = []
    dot_contours = []
    pen_x = 0

    for info, pos in zip(hb_buf.glyph_infos, hb_buf.glyph_positions):
        gname = order[info.codepoint]
        raw = DecomposingRecordingPen(glyph_set)
        glyph_set[gname].draw(raw)
        cubic = RecordingPen()
        raw.replay(Qu2CuPen(cubic, max_err=0.5, all_cubic=True))

        ox = pen_x + pos.x_offset
        oy = pos.y_offset
        pen_x += pos.x_advance

        contours = split_contours(cubic.value)
        info_list = []
        for contour in contours:
            pts = contour_points(contour, ox, oy)
            if not pts:
                continue
            bb = bbox(pts)
            w = bb[2] - bb[0]
            h = bb[3] - bb[1]
            info_list.append((contour, pts, bb, w, h))

        # Apostrophes sit above the baseline like dots but belong to the letters.
        force_base = "quote" in gname or "apostrophe" in gname
        for i, (contour, pts, bb, w, h) in enumerate(info_list):
            inside_other = any(
                i != j and contained(bb, other[2])
                for j, other in enumerate(info_list)
            )
            is_dot = (
                not force_base
                and not inside_other
                and max(w, h) <= MAX_DOT_DIM * upem
                and w * h <= MAX_DOT_AREA * upem * upem
            )
            entry = (contour, ox, oy, pts)
            (dot_contours if is_dot else base_contours).append(entry)

    all_pts = [p for entry in base_contours + dot_contours for p in entry[3]]
    min_x = min(p[0] for p in all_pts)
    max_x = max(p[0] for p in all_pts)
    min_y = min(p[1] for p in all_pts)
    max_y = max(p[1] for p in all_pts)

    pad = round(PAD * upem)
    width = round(max_x - min_x + 2 * pad)
    height = round(max_y - min_y + 2 * pad)
    scale_off = -min_x + pad  # x -> x + scale_off
    y_off = max_y + pad  # svg y = y_off - y

    def fx(x, ox):
        return round(ox + x + scale_off)

    def fy(y, oy):
        return round(y_off - (oy + y))

    def emit(entry, center=None):
        contour, ox, oy, _ = entry
        cx, cy = center if center else (0, 0)
        out = []
        for op, args in contour:
            if op == "moveTo":
                x, y = args[0]
                out.append(f"M{fx(x, ox) - cx} {fy(y, oy) - cy}")
            elif op == "lineTo":
                x, y = args[0]
                out.append(f"L{fx(x, ox) - cx} {fy(y, oy) - cy}")
            elif op == "curveTo":
                (x1, y1), (x2, y2), (x3, y3) = args
                out.append(
                    f"C{fx(x1, ox) - cx} {fy(y1, oy) - cy} {fx(x2, ox) - cx} {fy(y2, oy) - cy} {fx(x3, ox) - cx} {fy(y3, oy) - cy}"
                )
            elif op == "closePath":
                out.append("Z")
        return " ".join(out)

    base_d = " ".join(emit(entry) for entry in base_contours)

    dots = []
    for entry in dot_contours:
        pts = entry[3]
        bb = bbox(pts)
        cx = round(((bb[0] + bb[2]) / 2 + scale_off))
        cy = round((y_off - (bb[1] + bb[3]) / 2))
        # Dot outlines are stored around their own centre (0,0) so the scroll
        # timeline can scale / rotate them in place inside a translated <g>.
        dots.append({"d": emit(entry, (cx, cy)), "cx": cx, "cy": cy})
    # Reading order: Arabic is right-to-left, English left-to-right.
    dots.sort(key=lambda d: d["cx"], reverse=(direction == "rtl"))

    return {
        "width": width,
        "height": height,
        "upem": upem,
        "base": base_d,
        "dots": dots,
    }


def main():
    shapes = {}
    for locale, text, direction, wght, needed in LINES:
        if locale == "ar":
            font_path = AR_FONT
        else:
            font_path = find_en_font(needed)
        shape = shape_text(font_path, text, direction, wght, needed)
        shapes[locale] = shape
        print(
            f"{locale}: {shape['width']}x{shape['height']} units, upem {shape['upem']}, "
            f"{len(shape['dots'])} dots"
        )

    lines = [
        "// AUTO-GENERATED by scripts/make-call-line.py — do not edit by hand.",
        "// Outlined copy of the Process CTA's second line with its dots separated",
        "// so the scroll timeline can place them onto the letters.",
        "",
        "export interface CallLineDot {",
        "  /** SVG path for one dot / tittle / full stop. */",
        "  d: string;",
        "  cx: number;",
        "  cy: number;",
        "}",
        "",
        "export interface CallLineShape {",
        "  width: number;",
        "  height: number;",
        "  upem: number;",
        "  base: string;",
        "  dots: CallLineDot[];",
        "}",
        "",
        "export const CALL_LINE_SHAPES: Record<\"ar\" | \"en\", CallLineShape> = {",
    ]
    for locale in ("ar", "en"):
        s = shapes[locale]
        lines.append(f"  {locale}: {{")
        lines.append(f"    width: {s['width']},")
        lines.append(f"    height: {s['height']},")
        lines.append(f"    upem: {s['upem']},")
        lines.append(f"    base: {s['base']!r},")
        lines.append("    dots: [")
        for dot in s["dots"]:
            lines.append(
                f"      {{ d: {dot['d']!r}, cx: {dot['cx']}, cy: {dot['cy']} }},"
            )
        lines.append("    ],")
        lines.append("  },")
    lines.append("};")
    lines.append("")

    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(lines))
    print(f"wrote {OUT_FILE}")


if __name__ == "__main__":
    main()
