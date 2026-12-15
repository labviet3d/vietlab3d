// Tiến độ học tập lưu cục bộ bằng IndexedDB (không backend). Không có IndexedDB → giữ tạm trong bộ nhớ.
export type ProgressRecord =
  | { type: 'view'; code: string; name: string; ts: number }
  | { type: 'predict'; code: string; name: string; choice: string; correct: boolean | null; ts: number }
  | { type: 'practice'; code: string; name: string; score: number; total: number; ts: number }

const DB = 'chemquest-progress', STORE = 'records'
let memory: ProgressRecord[] = []

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { autoIncrement: true })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  } finally { db.close() }
}

const hasIdb = () => typeof indexedDB !== 'undefined'

export async function addRecord(r: ProgressRecord): Promise<void> {
  if (!hasIdb()) { memory.push(r); return }
  try { await run('readwrite', (s) => s.add(r)) } catch { memory.push(r) }
}

export async function listRecords(): Promise<ProgressRecord[]> {
  if (!hasIdb()) return [...memory]
  try { return [...await run('readonly', (s) => s.getAll() as IDBRequest<ProgressRecord[]>), ...memory] } catch { return [...memory] }
}

export async function clearRecords(): Promise<void> {
  memory = []
  if (hasIdb()) try { await run('readwrite', (s) => s.clear()) } catch { /* không xóa được: bỏ qua */ }
}

export function summarize(rs: ProgressRecord[]) {
  const viewed = new Set(rs.filter((r) => r.type === 'view').map((r) => r.code))
  const predicts = rs.filter((r): r is Extract<ProgressRecord, { type: 'predict' }> => r.type === 'predict')
  const graded = predicts.filter((p) => p.correct !== null)
  const practice = rs.filter((r): r is Extract<ProgressRecord, { type: 'practice' }> => r.type === 'practice')
  const total = practice.reduce((s, p) => s + p.total, 0)
  return {
    viewed: viewed.size,
    predictions: predicts.length,
    predictionRate: graded.length ? graded.filter((p) => p.correct).length / graded.length : null,
    practiceRate: total ? practice.reduce((s, p) => s + p.score, 0) / total : null,
  }
}
