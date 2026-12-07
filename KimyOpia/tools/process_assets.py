"""
KimyOpia - Araç görseli işleyici
Beyaz arka planlı render görsellerini şeffaf PNG'ye çevirir.

Kullanım:
    python tools/process_assets.py <kaynak_klasör>

Kaynak klasördeki `tool_<id>_*.jpg|png` dosyalarını bulur,
arka planı kenarlardan flood-fill ile kaldırır, beyaz haleyi temizler,
içeriğe göre kırpar ve assets/tools/<id>.png olarak 512x512 kaydeder.
"""
import sys
import re
from collections import deque
from pathlib import Path
from PIL import Image

OUT_SIZE = 512
PADDING = 0.06      # kenar boşluğu oranı
T_LO = 10           # bu değerin altı tamamen şeffaf (beyazdan sapma)
T_HI = 48           # bu değerin üstü tamamen opak; arası yumuşak geçiş


def whiteness_dev(px):
    r, g, b = px[:3]
    return 255 - min(r, g, b)


def remove_background(img: Image.Image) -> Image.Image:
    img = img.convert('RGB')
    w, h = img.size
    src = img.load()
    out = Image.new('RGBA', (w, h))
    dst = out.load()

    # Varsayılan: tamamen opak
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            dst[x, y] = (r, g, b, 255)

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        idx = y * w + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b = src[x, y]
        d = 255 - min(r, g, b)
        if d >= T_HI:
            continue  # nesne sınırı
        a = 0.0 if d <= T_LO else (d - T_LO) / (T_HI - T_LO)
        if a <= 0:
            dst[x, y] = (255, 255, 255, 0)
        else:
            # Beyazdan ayrıştır (un-premultiply) → hale kalmaz
            def un(c):
                v = (c - 255 * (1 - a)) / a
                return max(0, min(255, int(round(v))))
            dst[x, y] = (un(r), un(g), un(b), int(round(a * 255)))
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    return out


def crop_and_square(img: Image.Image) -> Image.Image:
    alpha = img.getchannel('A').point(lambda v: 255 if v > 12 else 0)
    bbox = alpha.getbbox()
    if bbox:
        img = img.crop(bbox)
    w, h = img.size
    side = int(max(w, h) * (1 + PADDING * 2))
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    # Yatayda ortala, dikeyde alta yasla (araçlar zemine otursun)
    ox = (side - w) // 2
    oy = side - h - int(side * PADDING)
    canvas.paste(img, (ox, oy), img)
    return canvas.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)


def main():
    src_dir = Path(sys.argv[1])
    out_dir = Path(__file__).resolve().parent.parent / 'assets' / 'tools'
    out_dir.mkdir(parents=True, exist_ok=True)

    pattern = re.compile(r'^tool_(.+?)_\d+\.(jpg|jpeg|png)$', re.I)
    latest = {}
    for f in src_dir.iterdir():
        m = pattern.match(f.name)
        if not m:
            continue
        tool_id = m.group(1).replace('_', '-')
        # Aynı araç için en son üretilen dosyayı kullan
        if tool_id not in latest or f.stat().st_mtime > latest[tool_id].stat().st_mtime:
            latest[tool_id] = f

    only = set(sys.argv[2:])
    for tool_id, f in sorted(latest.items()):
        if only and tool_id not in only:
            continue
        img = Image.open(f)
        # Pipet: üstteki puar (kauçuk başlık) kesilir; pipet puarsız olmalı
        if tool_id == 'pipet':
            w, h = img.size
            img = img.crop((0, int(h * 0.258), w, h))
        img = remove_background(img)
        # Puar: eğik üretildi; dik dursun
        if tool_id == 'puar':
            img = img.rotate(25, expand=True, resample=Image.BICUBIC)
        img = crop_and_square(img)
        out_path = out_dir / f'{tool_id}.png'
        img.save(out_path, optimize=True)
        print(f'OK  {tool_id:22s} <- {f.name}')

    # Uygulamanın hangi araçlar için PNG olduğunu + içerik kutularını bilmesi için manifest
    # Kutu: [sol, üst, sağ, alt] (0-1) — mıknatıs (snap) noktaları buradan hesaplanır
    ids = sorted(p.stem for p in out_dir.glob('*.png'))
    boxes = {}
    for tid in ids:
        im = Image.open(out_dir / f'{tid}.png').convert('RGBA')
        a = im.getchannel('A').point(lambda v: 255 if v > 12 else 0)
        bb = a.getbbox()
        if bb:
            W, H = im.size
            boxes[tid] = [round(bb[0] / W, 4), round(bb[1] / H, 4), round(bb[2] / W, 4), round(bb[3] / H, 4)]
    import json
    manifest = out_dir / 'manifest.js'
    manifest.write_text(
        '// Otomatik üretildi: tools/process_assets.py\n'
        'window.TOOL_IMAGES = new Set(' + json.dumps(ids) + ');\n'
        'window.TOOL_IMAGE_BOX = ' + json.dumps(boxes) + ';\n',
        encoding='utf-8')
    print(f'Manifest: {len(ids)} görsel')


if __name__ == '__main__':
    main()
