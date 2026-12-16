// S3.20: tách hồ sơ dài khỏi library.json. Chạy sau classify-groups.cjs: node scripts/split-library.cjs
// Ra: src/data/library-lite.json (mục không có doc, trừ ident/chem/micro dùng cho tìm kiếm đồng bộ) và
//     src/data/library-docs.json ({mã: doc đầy đủ}). library.json không đổi (nguồn gốc dữ liệu, test cũ vẫn dùng).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'data');
const lib = JSON.parse(fs.readFileSync(path.join(dir, 'library.json'), 'utf8'));
const lite = lib.map(({ doc, ...r }) => ({ ...r, doc: { ident: doc.ident, chem: doc.chem, micro: doc.micro } }));
const docs = Object.fromEntries(lib.map((i) => [i.code, i.doc]));
fs.writeFileSync(path.join(dir, 'library-lite.json'), JSON.stringify(lite) + '\n');
fs.writeFileSync(path.join(dir, 'library-docs.json'), JSON.stringify(docs) + '\n');
console.log('lite', lite.length, 'docs', Object.keys(docs).length);
