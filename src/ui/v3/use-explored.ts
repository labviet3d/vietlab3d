import { useEffect, useState } from 'react'
import { listRecords } from '../progress'
import type { Status } from './tag'

/** Trạng thái học từng thẻ từ tiến độ cục bộ: có dự đoán/luyện tập = xong; chỉ xem = đang học; chưa có = mới. */
export function useExplored(): Record<string, Status> {
  const [m, setM] = useState<Record<string, Status>>({})
  useEffect(() => {
    let live = true
    listRecords().then((rs) => {
      const out: Record<string, Status> = {}
      for (const r of rs) out[r.code] = r.type === 'view' ? out[r.code] ?? 'dang' : 'xong'
      if (live) setM(out)
    }).catch(() => {})
    return () => { live = false }
  }, [])
  return m
}
