"""Draws the favicon: the header's eye, simplified so it still reads at 16px.

    uv run --no-project --with resvg-py --with pillow python scripts/art/favicon.py
"""
import io
import math
import random
from pathlib import Path

import resvg_py
from PIL import Image

PUBLIC = Path(__file__).parent.parent.parent / 'public'
RED, NIGHT, GOLD, BONE = '#f2441a', '#0c0a09', '#f7ae3c', '#f4ead6'


def burst(points, inner, outer, color):
    rng = random.Random(6)  # same seed for both layers, so the spikes line up
    corners = []
    for i in range(points * 2):
        angle = math.pi * i / points - math.pi / 2
        radius = inner if i % 2 else outer * rng.uniform(.9, 1)
        corners.append(f'{32 + radius * math.cos(angle):.1f},{32 + radius * math.sin(angle):.1f}')
    return f'<polygon points="{" ".join(corners)}" fill="{color}"/>'


ART = (
    burst(11, 24, 32, RED) + f'<circle cx="32" cy="32" r="21.5" fill="{NIGHT}"/>'
    + f'<path d="M13 32.5C21 21.5 43 21.5 51 32.5C43 43.5 21 43.5 13 32.5Z" fill="{BONE}" stroke="{GOLD}" stroke-width="2.6" stroke-linejoin="round"/>'
    + f'<circle cx="32" cy="32.5" r="7.4" fill="{RED}"/><circle cx="32" cy="32.5" r="3.3" fill="{NIGHT}"/>'
)


def svg(body, view='0 0 64 64'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">{body}</svg>'


def png(source, size):
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=source, width=size, height=size)))).convert('RGBA')


icon = svg(ART)
(PUBLIC / 'favicon.svg').write_text(icon)
png(icon, 96).save(PUBLIC / 'favicon.png', optimize=True)
sizes = [png(icon, n) for n in (48, 32, 16)]
sizes[0].save(PUBLIC / 'favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=sizes[1:])
# iOS fills transparency with black and rounds the corners itself, so give it a full square
png(svg(f'<rect x="-8" y="-8" width="80" height="80" fill="#14100e"/>{ART}', '-8 -8 80 80'), 180).convert('RGB').save(PUBLIC / 'apple-touch-icon.png', optimize=True)
