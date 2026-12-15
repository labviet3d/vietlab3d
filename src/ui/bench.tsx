import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Lab } from '../scene'
import { Micro } from '../micro'
import { Controls } from '.'
import type { ReactionInput } from '../contract'

/** Bàn thí nghiệm 3D hiện có (kim loại + HCl, Cu + HNO₃), giữ nguyên hành vi. */
export function Bench({ initial }: { initial?: Partial<ReactionInput> }) {
  const [view, setView] = useState<'lab' | 'micro'>('lab')
  const [input, setInput] = useState<ReactionInput>({ cHCl: 1, vHCl: 50, mZn: 1, tempC: 25, ...initial })
  return (
    <div className="bench">
      <Canvas style={{ position: 'fixed', inset: 0 }}>{view === 'lab' ? <Lab input={input} /> : <Micro input={input} />}</Canvas>
      <button type="button" className="bench-toggle" onClick={() => setView(view === 'lab' ? 'micro' : 'lab')}>
        {view === 'lab' ? 'Soi kính hiển vi (mức vi mô)' : 'Quay lại bàn thí nghiệm'}
      </button>
      <Controls input={input} onChange={setInput} />
    </div>
  )
}
