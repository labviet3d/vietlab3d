// BM25 cục bộ, không dependency (cho ~700 đoạn). shortcut: tìm trên token, không stem; nâng lên MiniSearch nếu corpus > 10k đoạn.
export interface Hit { id: number; score: number }
export class BM25 {
  private tf: Map<string, number>[] = []
  private len: number[] = []
  private df = new Map<string, number>()
  private avg = 0
  constructor(docs: string[][], private k1 = 1.4, private b = 0.75) {
    for (const d of docs) {
      const m = new Map<string, number>()
      for (const t of d) m.set(t, (m.get(t) ?? 0) + 1)
      this.tf.push(m); this.len.push(d.length)
      for (const t of m.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1)
    }
    this.avg = this.len.reduce((a, b) => a + b, 0) / Math.max(1, docs.length)
  }
  has(t: string) { return this.df.has(t) }
  private idf(t: string) { const N = this.tf.length, n = this.df.get(t) ?? 0; return Math.log(1 + (N - n + 0.5) / (n + 0.5)) }
  /** Tỉ lệ khối lượng IDF của các token truy vấn có mặt trong đoạn `id` (token lạ tính idf lớn nhất → kéo tỉ lệ xuống). */
  coverage(q: string[], id: number): number {
    const uniq = [...new Set(q)]
    let hit = 0, all = 0
    for (const t of uniq) { const w = this.idf(t); all += w; if (this.tf[id].has(t)) hit += w }
    return all ? hit / all : 0
  }
  search(q: string[], limit = 5): Hit[] {
    const N = this.tf.length, out: Hit[] = []
    for (let i = 0; i < N; i++) {
      let s = 0
      for (const t of q) {
        const f = this.tf[i].get(t); if (!f) continue
        const n = this.df.get(t)!
        s += Math.log(1 + (N - n + 0.5) / (n + 0.5)) * (f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * this.len[i]) / this.avg))
      }
      if (s > 0) out.push({ id: i, score: s })
    }
    return out.sort((a, b) => b.score - a.score).slice(0, limit)
  }
}
