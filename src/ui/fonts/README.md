Phông nhúng sẵn (không CDN; demo chạy offline). Cả hai giấy phép SIL OFL 1.1 (xem tệp OFL-*.txt).
- Be Vietnam Pro SemiBold/Bold (tiêu đề) — https://github.com/bettergui/BeVietnamPro, lấy từ google/fonts/ofl/bevietnampro.
- Noto Sans Regular/Bold (nội dung) — google/fonts/ofl/notosans (bản NotoSans-*.ttf của gói fonts-noto).
Cắt tập ký tự (Latin + tiếng Việt + ký hiệu hóa học: chỉ số trên/dưới, mũi tên, ±…) bằng fonttools:
pyftsubset <tệp>.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0309,U+0323,U+1EA0-1EF9,U+2013-2014,U+2018-201D,U+2022,U+2026,U+2032-2033,U+2070-209F,U+20AB,U+2190-2199,U+21C4,U+21CC,U+2212,U+2217,U+221A,U+2264-2265,U+2248,U+00B0,U+00B7,U+00D7,U+21D2" --flavor=woff2 --layout-features='*'
