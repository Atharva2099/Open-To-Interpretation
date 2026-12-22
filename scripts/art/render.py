"""Renders the header, post covers and share image into public/images. macOS only (uses qlmanage and sips), needs cwebp.

Draw a new cover: add a function to covers.py, list it there and in COVERS below, then run
    uv run python scripts/art/render.py
"""
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
IMAGES = HERE.parent.parent / 'public' / 'images'
COVERS = {
    'political': 'political-probes', 'wolfe': 'wolfeclick', 'trip': 'trip-ai', 'queens': 'n-queens-monte-carlo',
    'quiz': 'easyquizzes', 'sudoku': 'valid-sudoku', 'shell': 'shell-in-c',
}


def texture(name, seed, freq, octaves, gain, cut, shade):
    return (f'<filter id="{name}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="{freq}" '
            f'numOctaves="{octaves}" seed="{seed}"/><feColorMatrix values="0 0 0 0 {shade}  0 0 0 0 {shade * .96}  0 0 0 0 {shade * .87}  {gain} 0 0 0 {cut}"/></filter>')


DEFS = (
    '<linearGradient id="gold" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ffc65c"/><stop offset=".5" stop-color="#f0a02f"/><stop offset="1" stop-color="#c9661b"/></linearGradient>'
    '<linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset=".22" stop-color="#4a1206"/><stop offset=".45" stop-color="#f2441a"/><stop offset=".65" stop-color="#f7ae3c"/></linearGradient>'
    + texture('flake', 12, '.11', 5, 19, -13.1, .03)
    + texture('scratch', 5, '.5 .0035', 3, 15, -10.4, .95)
    + texture('speck', 21, '.32', 2, 20, -14.6, .95)
)


def wear(svg, y, w, h):
    box = f'x="0" y="{y}" width="{w}" height="{h}"'
    svg = svg.replace('<defs>', '<defs>' + DEFS, 1)
    end = svg.rindex('</svg>')
    return svg[:end] + f'<rect {box} filter="url(#flake)"/><rect {box} filter="url(#scratch)" opacity=".3"/><rect {box} filter="url(#speck)" opacity=".55"/></svg>'


def rasterize(svg, name, tmp, w, h):
    source = tmp / f'{name}.svg'
    source.write_text(svg)
    subprocess.run(['qlmanage', '-t', '-s', str(w), '-o', tmp, source], check=True, capture_output=True)
    subprocess.run(['sips', '-c', str(h), str(w), f'{source}.png', '--out', tmp / f'{name}.png'], check=True, capture_output=True)
    return tmp / f'{name}.png'


def webp(png, out, *args):
    subprocess.run(['cwebp', '-quiet', '-q', '80', *args, png, '-o', out], check=True)


def jpeg(png, out):
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '80', png, '--out', out], check=True, capture_output=True)


def main():
    tmp = Path(tempfile.mkdtemp())
    covers = IMAGES / 'covers'
    subprocess.run([sys.executable, HERE / 'covers.py', tmp], check=True)
    header = subprocess.run([sys.executable, HERE / 'masthead.py'], check=True, capture_output=True, text=True).stdout
    drawing = header.replace('scale="6"', 'scale="13"')
    header = wear(drawing, 0, 2600, 420)

    def cover(item):
        name, slug = item
        svg = (tmp / f'{name}.svg').read_text().replace('scale="8"', 'scale="17"')
        png = rasterize(wear(svg, 285, 1200, 630), f'{name}-worn', tmp, 1200, 630)
        jpeg(png, covers / f'{slug}.jpg')
        webp(png, covers / f'{slug}-thumb.webp', '-resize', '720', '0')

    def masthead():
        square = re.sub(r'<svg [^>]*>', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1090 2600 2600" width="2600" height="2600">', header, count=1)
        webp(rasterize(square, 'masthead', tmp, 2600, 420), IMAGES / 'masthead.webp')

    def share():
        # The right-hand end of the header, framed for link previews
        title = ('<g fill="#f4ead6" font-family="Georgia"><g font-weight="bold" font-size="36"><text x="1680" y="196">OPEN TO</text>'
                 '<text x="1680" y="234">INTERPRETATION</text></g><text x="1681" y="264" font-style="italic" font-size="17">notes on mechanistic interpretability</text></g>')
        svg = re.sub(r'<svg [^>]*>', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="1640 -240 900 900" width="1200" height="1200"><rect x="1600" y="-260" width="1000" height="1000" fill="#14100e"/>', drawing, count=1)
        end = svg.rindex('</svg>')
        svg = wear(svg[:end] + title + '</svg>', -30, 2600, 480)
        png = rasterize(svg, 'share', tmp, 1200, 630)
        jpeg(png, IMAGES / 'share.jpg')
        webp(png, covers / 'default-thumb.webp', '-resize', '720', '0')

    with ThreadPoolExecutor(4) as pool:
        jobs = [pool.submit(masthead), pool.submit(share), *(pool.submit(cover, item) for item in COVERS.items())]
        for job in jobs:
            job.result()


if __name__ == '__main__':
    main()
