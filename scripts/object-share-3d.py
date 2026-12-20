# Tỉ lệ vật/khung của ảnh chụp canvas 3D: chiều cao hộp bao các điểm "vật" (kính/chất lỏng/dụng cụ: sẫm hơn nền ≥35 mức sáng, không ấm màu như bàn) / chiều cao khung (ảnh chụp bằng s3dh: mọi lớp HTML ẩn, chỉ còn canvas).
import subprocess, sys
for f in sys.argv[1:]:
    w, h = map(int, subprocess.check_output(['identify', '-format', '%w %h', f]).split()); raw = subprocess.check_output(['convert', f, '-depth', '8', 'rgb:-'])
    at = lambda x, y: tuple(raw[(y * w + x) * 3:(y * w + x) * 3 + 3]); bg = at(6, h // 2); L = lambda p: sum(p) / 3
    rows = [y for y in range(h) if any(L(bg) - L(p) > 35 and p[0] - p[2] < 9 for p in (at(x, y) for x in range(0, w, 2)))]
    end = rows[0] if rows else 0
    for y in rows:
        if y - end > 8: break
        end = y # lấy đoạn liên tục đầu tiên: dừng ở khe (bỏ mép bàn/đổ bóng phía dưới)
    rows = [y for y in rows if y <= end]
    print(f"{f.split('/')[-1]}: vật {min(rows)}–{max(rows)} / {h} px = {100 * (max(rows) - min(rows)) // h}%") if rows else print(f, 'không thấy vật')
