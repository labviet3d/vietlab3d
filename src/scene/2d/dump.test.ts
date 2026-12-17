// @ts-nocheck — công cụ chụp ảnh nội bộ, cần kiểu node
// Công cụ xem ảnh: DUMP2D=<thư mục> npx vitest run src/scene/2d/dump.test.ts → ghi HTML chứa mọi cảnh (bỏ qua khi không đặt biến).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import scenes from '../../data/scenes.json'
import Scene2D from './index'

const dir = process.env.DUMP2D
it.skipIf(!dir)('dump', () => {
  mkdirSync(dir!, { recursive: true })
  const css = readFileSync('src/ui/tokens.css', 'utf8').replace(/@font-face[^\n]*\n/g, '') + readFileSync('src/scene/2d/scene2d.css', 'utf8')
  const all = Object.keys(scenes as object)
  for (const p of [0.5, 1]) {
    const cells = all.map((c, n) => `<figure><figcaption>${c}</figcaption>${renderToStaticMarkup(createElement(Scene2D, { itemId: c, progress: p, size: { width: 380, height: 260 }, reducedMotion: true })).replaceAll('_R_0_', `f${n}_`)}</figure>`).join('')
    writeFileSync(`${dir}/all-p${p * 10}.html`, `<meta charset=utf8><style>${css} body{margin:0;background:var(--bg);font-family:sans-serif} main{display:grid;grid-template-columns:repeat(4,380px);gap:6px;width:1560px} figure{margin:0;height:330px;overflow:hidden} figcaption{font:12px monospace;color:var(--text)} svg{width:380px;height:auto}</style><main>${cells}</main>`)
  }
})
