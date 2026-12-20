// Hình học từng loại bình. Gốc (0,0) = giữa đáy bình trên mặt bàn; y âm đi lên. `inner` là đường bao phía trong (cắt chất bên trong), it/ib = mép trên/đáy trong.
export interface Geo { kind: string; w: number; h: number; outer: string; inner: string; it: number; ib: number; hw: number }

const G: Record<string, Geo> = {
  tube: { kind: 'tube', w: 76, h: 205, outer: 'M-38 -205 V-38 A38 38 0 0 0 38 -38 V-205', inner: 'M-33 -201 V-38 A33 33 0 0 0 33 -38 V-201 Z', it: -201, ib: -5, hw: 33 },
  beaker: { kind: 'beaker', w: 130, h: 150, outer: 'M-66 -152 L-59 -142 V-14 Q-59 0 -45 0 H45 Q59 0 59 -14 V-142 L66 -152', inner: 'M-54 -146 V-16 Q-54 -5 -43 -5 H43 Q54 -5 54 -16 V-146 Z', it: -146, ib: -5, hw: 54 },
  flask: { kind: 'flask', w: 150, h: 205, outer: 'M-24 -205 H24 V-125 L68 -16 Q74 0 58 0 H-58 Q-74 0 -68 -16 L-24 -125 Z', inner: 'M-19 -200 H19 V-123 L63 -18 Q66 -5 54 -5 H-54 Q-66 -5 -63 -18 L-19 -123 Z', it: -200, ib: -5, hw: 60 },
  jar: { kind: 'jar', w: 120, h: 205, outer: 'M-60 -205 V-12 Q-60 0 -48 0 H48 Q60 0 60 -12 V-205', inner: 'M-55 -200 V-14 Q-55 -5 -46 -5 H46 Q55 -5 55 -14 V-200 Z', it: -200, ib: -5, hw: 55 },
  cell: { kind: 'cell', w: 250, h: 175, outer: 'M-125 -175 V-10 Q-125 0 -113 0 H113 Q125 0 125 -10 V-175', inner: 'M-120 -170 V-12 Q-120 -5 -110 -5 H110 Q120 -5 120 -12 V-170 Z', it: -170, ib: -5, hw: 120 },
  reactor: { kind: 'reactor', w: 250, h: 190, outer: 'M-125 -190 H125 V0 H-125 Z', inner: 'M-120 -185 H120 V-5 H-120 Z', it: -185, ib: -5, hw: 120 },
  burner: { kind: 'burner', w: 110, h: 165, outer: 'M-20 -120 H20 V0 H-20 Z', inner: 'M-16 -116 H16 V-4 H-16 Z', it: -116, ib: -4, hw: 16 },
}
export const geoOf = (kind: string): Geo => G[kind] ?? G.tube
