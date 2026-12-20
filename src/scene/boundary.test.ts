import { describe, expect, it } from 'vitest'

// Ranh giới hợp đồng: src/scene/** không import src/ui/**.
const g = import.meta.glob('./**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
describe('ranh giới module', () => {
  it('src/scene không import src/ui', () => {
    expect(Object.values(g).every((t) => t.length > 50), 'đọc được nội dung tệp (không rỗng)').toBe(true)
    for (const [file, text] of Object.entries(g)) if (!file.endsWith('boundary.test.ts')) expect(/from\s+['"](\.\.\/)+ui(\/|['"])/.test(text), file).toBe(false)
  })
})
