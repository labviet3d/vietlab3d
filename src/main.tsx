import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Lab } from './scene'
import { Micro } from './micro'
import { Controls } from './ui'
import type { ReactionInput } from './contract'

function App() {
  const [view, setView] = useState<'lab' | 'micro'>('lab')
  const [input, setInput] = useState<ReactionInput>({ cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 })
  return (<>
    <Canvas style={{ position: 'fixed', inset: 0 }}>{view === 'lab' ? <Lab input={input} /> : <Micro input={input} />}</Canvas>
    <button type="button" onClick={() => setView(view === 'lab' ? 'micro' : 'lab')}
      style={{ position: 'fixed', top: 12, left: 12, zIndex: 5 }}>
      {view === 'lab' ? 'Soi kính hiển vi (mức vi mô)' : 'Quay lại bàn thí nghiệm'}
    </button>
    <Controls input={input} onChange={setInput} />
  </>)
}
createRoot(document.getElementById('root')!).render(<App />)
