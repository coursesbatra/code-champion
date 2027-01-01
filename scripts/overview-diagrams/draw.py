"""Draws the overview image of every lesson: python scripts/overview-diagrams/draw.py
Writes src/assets/diagrams/<project>/<language>.svg. The texts are in projects.py. Needs only Python."""
import re
from html import escape
from pathlib import Path

from projects import PROJECTS

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "assets" / "diagrams"
WIDTH, MARGIN, INNER = 1200, 30, 1140
BG, PANEL, LINE, TEXT, MUTED = "#0b1220", "#121c30", "#2c3d5c", "#f1f5f9", "#a9b7cc"
COLORS = {"green": ("#12372a", "#4ade80"), "blue": ("#14304f", "#60a5fa"), "purple": ("#2f2150", "#c084fc"), "red": ("#45191f", "#f87171")}
FONT = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif"

# Simple icons (24 x 24) for things that have no logo.
ICONS = {
    "user": '<circle cx="12" cy="7.5" r="4.5" fill="#2563eb"/><path d="M3 22a9 8 0 0 1 18 0Z" fill="#2563eb"/>',
    "storage": '<path d="M3 5v14c0 1.7 4 3 9 3s9-1.300 9-3V5Z" fill="#d97706"/><ellipse cx="12" cy="5" rx="9" ry="3" fill="#fbbf24"/><path d="M3 12c0 1.700 4 3 9 3s9-1.300 9-3" fill="none" stroke="#fff" stroke-width="1.300"/>',
    "cloud": '<path d="M6.500 20a5.500 5.500 0 0 1-.6-10.960A7 7 0 0 1 19.300 10.800 4.700 4.700 0 0 1 18.800 20Z" fill="#0284c7"/>',
    "file": '<path d="M5 1h9l6 6v16H5Z" fill="#0f766e"/><path d="M14 1v6h6Z" fill="#99f6e4"/><path d="m8.500 15 2.500 2.500 5-5.500" fill="none" stroke="#fff" stroke-width="2"/>',
    "browser": '<rect x="1" y="3" width="22" height="18" rx="2.500" fill="#4f46e5"/><path d="M3 8.500h18V19H3Z" fill="#e0e7ff"/><circle cx="4.500" cy="5.800" r="1" fill="#fff"/><circle cx="7.700" cy="5.800" r="1" fill="#fff"/>',
    "layers": '<path d="m12 12 10 5-10 5-10-5Z" fill="#9a3412"/><path d="m12 7 10 5-10 5-10-5Z" fill="#ea580c" stroke="#fff"/><path d="m12 2 10 5-10 5L2 7Z" fill="#fb923c" stroke="#fff"/>',
    "chat": '<path d="M3 2h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H11l-6 5v-5H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#7c3aed"/><circle cx="7" cy="9.500" r="1.600" fill="#fff"/><circle cx="12" cy="9.500" r="1.600" fill="#fff"/><circle cx="17" cy="9.500" r="1.600" fill="#fff"/>',
}


class Drawing:
    def __init__(self):
        self.parts, self.logo_count = [], 0

    def add(self, svg):
        self.parts.append(svg)

    def text(self, x, y, value, size=20, fill=TEXT, weight=400, anchor="start", room=None, mono=False):
        """`room` is the width the text must fit in, used to find text that is too long."""
        extra = ' font-family="Consolas, Menlo, monospace" xml:space="preserve"' if mono else ""
        extra += f' data-room="{room:.0f}"' if room else ""
        self.add(f'<text x="{x:g}" y="{y:g}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}"{extra}>{escape(value)}</text>')

    def box(self, x, y, w, h, fill=PANEL, stroke=LINE, r=12):
        self.add(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>')

    def arrow(self, x1, y1, x2, y2, both=False, color="#dbe4f0"):
        """A line with solid heads. The line stops at the base of each head, so nothing overlaps."""
        length = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
        ux, uy, head, half = (x2 - x1) / length, (y2 - y1) / length, 13, 6.5

        def draw_head(tip_x, tip_y, direction):
            base_x, base_y = tip_x - ux * head * direction, tip_y - uy * head * direction
            self.add(f'<path d="M{tip_x:.1f} {tip_y:.1f}L{base_x - uy * half:.1f} {base_y + ux * half:.1f}L{base_x + uy * half:.1f} {base_y - ux * half:.1f}Z" fill="{color}"/>')
            return base_x, base_y

        end = draw_head(x2, y2, 1)
        start = draw_head(x1, y1, -1) if both else (x1, y1)
        self.add(f'<path d="M{start[0]:.1f} {start[1]:.1f}L{end[0]:.1f} {end[1]:.1f}" stroke="{color}" stroke-width="2.5"/>')

    def icon(self, name, x, y, size):
        """A white tile with the logo inside: dark logos stay visible on the dark background."""
        self.add(f'<rect x="{x:g}" y="{y:g}" width="{size}" height="{size}" rx="14" fill="#ffffff"/>')
        pad = size * 0.16
        inner = size - 2 * pad
        if name in ICONS:
            body, view = ICONS[name], "0 0 24 24"
        else:
            source = (HERE / "logos" / f"{name}.svg").read_text(encoding="utf8")
            view = re.search(r'viewBox="([^"]+)"', source)[1]
            body = re.search(r"<svg[^>]*>(.*)</svg>", source, re.S)[1]
            # Several logos share one file, so every id gets its own prefix.
            self.logo_count += 1
            prefix = f"l{self.logo_count}-"
            body = re.sub(r'\bid="', f'id="{prefix}', body).replace("url(#", f"url(#{prefix}").replace('href="#', f'href="#{prefix}')
        self.add(f'<svg x="{x + pad:g}" y="{y + pad:g}" width="{inner:g}" height="{inner:g}" viewBox="{view}" xmlns:xlink="http://www.w3.org/1999/xlink">{body}</svg>')


def split_lines(value, max_chars):
    """One line if it fits, else two lines: broken at "|", or into similar lengths."""
    if "|" in value:
        whole = value.replace("|", "")
        return [whole] if len(whole) <= max_chars else value.split("|")
    if len(value) <= max_chars:
        return [value]
    words = value.split(" ")
    options = [(" ".join(words[:i]), " ".join(words[i:])) for i in range(1, len(words))]
    return list(min(options, key=lambda pair: max(len(pair[0]), len(pair[1])))) if options else [value]


def draw_architecture(d, project, top):
    height, tile = 196, 76
    d.box(MARGIN, top, INNER, height)
    nodes, links = project["nodes"], project["links"]
    branch = isinstance(nodes[-1], list)
    column = INNER / (len(nodes) + (0.35 if branch else 0))
    centers = [MARGIN + column * (index + 0.5) for index in range(len(nodes))]
    if branch:
        centers[-1] = MARGIN + INNER - 160  # more room for the two arrows
    middle = top + (78 if branch else 70)
    for index, node in enumerate(nodes):
        center = centers[index]
        if isinstance(node, list):
            left, tile_small = center - 104, 64
            for row, (icon, name, small) in enumerate(node):
                y = top + 16 + row * 84
                d.icon(icon, left, y, tile_small)
                d.text(left + 78, y + 28, name, 21, weight=700, room=176)
                d.text(left + 78, y + 52, small, 17, MUTED, room=176)
            continue
        icon, name, small = node
        d.icon(icon, center - tile / 2, middle - tile / 2, tile)
        d.text(center, middle + 72, name, 21, weight=700, anchor="middle", room=column - 20)
        d.text(center, middle + 98, small, 17, MUTED, anchor="middle", room=column - 20)
    for index, link in enumerate(links):
        start = centers[index] + tile / 2 + 16
        center = centers[index + 1]
        if isinstance(link, tuple):
            end = center - 120
            for row, label in enumerate(link):
                y = top + 48 + row * 84
                y1 = middle + (-14 if row == 0 else 14)
                d.arrow(start, y1, end, y, both=True)
                d.text((start + end) / 2, top + 36 if row == 0 else top + 144, label, 16, MUTED, anchor="middle", room=end - start + 10)
        else:
            end = center - tile / 2 - 16
            d.arrow(start, middle, end, middle, both=True)
            d.text((start + end) / 2, middle - 16, link, 17, MUTED, anchor="middle", room=end - start)
    return top + height


def draw_flows(d, project, top):
    row_height = 78
    height = row_height * len(project["flows"]) + 16
    d.box(MARGIN, top, INNER, height)
    for index, (label, color, steps) in enumerate(project["flows"]):
        fill, stroke = COLORS[color]
        y = top + 16 + index * row_height
        d.box(MARGIN + 16, y, 160, 60, fill, stroke, 10)
        d.text(MARGIN + 96, y + 37, label, 20, weight=700, anchor="middle", room=148)
        x, gap = MARGIN + 220, 46
        width = (INNER - 236 - gap * (len(steps) - 1)) / len(steps)
        d.arrow(MARGIN + 182, y + 30, x - 6, y + 30)
        for number, step in enumerate(steps):
            last = number == len(steps) - 1
            d.box(x, y, width, 60, "#1b2942", stroke if last else "#3b4f74", 10)
            lines = split_lines(step, int((width - 20) / 9.6))
            for line, value in enumerate(lines):
                d.text(x + width / 2, y + 37 + (line * 24 - 12 if len(lines) == 2 else 0), value, 19, anchor="middle", room=width - 14)
            if not last:
                d.arrow(x + width + 6, y + 30, x + width + gap - 6, y + 30)
            x += width + gap
    return top + height


def draw_bottom(d, project, top):
    height, half = 256, (INNER - 20) / 2
    right = MARGIN + half + 20
    d.box(MARGIN, top, half, height)
    d.text(MARGIN + 24, top + 38, project["code_title"], 22, weight=700, room=half - 48)
    for index, line in enumerate(project["code"]):
        d.text(MARGIN + 24, top + 76 + index * 26, line, 18, "#a7f3d0", mono=True, room=half - 48)
    d.box(right, top, half, height)
    d.text(right + 24, top + 38, "Good to know", 22, weight=700)
    for index, idea in enumerate(project["ideas"]):
        y = top + 82 + index * 44
        d.add(f'<circle cx="{right + 36:g}" cy="{y - 7}" r="13" fill="#166534"/><path d="m{right + 30:g} {y - 7} 4.500 4.500 8-9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>')
        d.text(right + 62, y, idea, 20, room=half - 80)
    return top + height


def draw_project(project):
    d = Drawing()
    before, accent, after = project["title"].partition(project["accent"])
    d.add(f'<text x="{WIDTH / 2:g}" y="62" font-size="42" font-weight="700" fill="{TEXT}" text-anchor="middle" data-room="{INNER}" xml:space="preserve">{escape(before)}<tspan fill="#fb923c">{escape(accent)}</tspan>{escape(after)}</text>')
    d.text(WIDTH / 2, 100, project["sub"], 21, MUTED, anchor="middle", room=INNER)
    bottom = draw_architecture(d, project, 128)
    bottom = draw_flows(d, project, bottom + 20)
    height = draw_bottom(d, project, bottom + 20) + MARGIN
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height:g}" width="{WIDTH}" height="{height:g}" font-family="{FONT}">'
            f'<rect width="{WIDTH}" height="{height:g}" rx="18" fill="{BG}"/>' + "\n".join(d.parts) + "</svg>\n")


for key, project in PROJECTS.items():
    target = OUT / f"{key}.svg"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(draw_project(project), encoding="utf8", newline="\n")
print(f"{len(PROJECTS)} images written to {OUT}")
