# Đo tương phản (WCAG) từ ảnh chụp cảnh 3D: nền ↔ chất lỏng (màu trung vị vùng giữa khung, bỏ bàn/viền) và nền ↔ biên kính (2% điểm tối nhất).
# Dùng: python3 -I scripts/contrast-3d.py ảnh1.jpg ảnh2.jpg ...  (ảnh do s3d chụp canvas; nền lấy ở góc trên trái)
import subprocess, sys
# đọc ảnh bằng ImageMagick (không cần PIL): convert ảnh.jpg -depth 8 rgb:-
def lin(c): c /= 255; return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
def lum(p): return 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2])
def cr(a, b): la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
for f in sys.argv[1:]:
    w, h = map(int, subprocess.check_output(['identify', '-format', '%w %h', f]).split()); raw = subprocess.check_output(['convert', f, '-depth', '8', 'rgb:-'])
    at = lambda x, y: tuple(raw[(y * w + x) * 3:(y * w + x) * 3 + 3]); bg = at(6, int(h * 0.5))
    box = [at(x, y) for y in range(int(h * 0.3), int(h * 0.72), 2) for x in range(int(w * 0.35), int(w * 0.8), 2)]
    liq = [p for p in box if max(abs(p[i] - bg[i]) for i in range(3)) > 14 and p[0] - p[2] < 9 and 0.12 < lum(p) < 0.75]
    dark = sorted(box, key=lambda p: -abs(lum(p) - lum(bg)))[: max(1, len(box) // 50)]
    med = lambda L: tuple(sorted(p[i] for p in L)[len(L) // 2] for i in range(3)) if L else bg
    ml, md = med(liq), med(dark)
    print(f"{f.split('/')[-1]}: nền {bg} · chất lỏng {ml} → {cr(bg, ml):.2f}:1 · biên {md} → {cr(bg, md):.2f}:1 (n_lỏng={len(liq)})")
