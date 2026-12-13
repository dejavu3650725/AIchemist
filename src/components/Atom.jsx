import React from 'react'
import { useL } from '../i18n'

// 보어 원자 모형. 전자 수 = 원자 번호(만든 순서). 껍질에는 2, 8, 8개씩 찬다.
export const shellsFor = (no) => {
  const caps = [2, 8, 8, 18]
  const out = []
  let left = no
  for (const cap of caps) {
    if (left <= 0) break
    out.push(Math.min(left, cap))
    left -= cap
  }
  return out
}

function Atom({ el }) {
  const L = useL()
  const shells = shellsFor(el.no)
  const radii = [27, 43, 57, 69]
  const size = 2 * (radii[shells.length - 1] + 8)
  const c = size / 2
  return (
    <svg className="atom" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={L.atomLabel(el.name, el.no, shells.join(', '))}>
      {shells.map((count, s) => (
        <g key={s} className="atom-shell" style={{ '--t': `${14 + s * 10}s`, '--dir': s % 2 ? 'reverse' : 'normal', transformOrigin: `${c}px ${c}px` }}>
          <circle cx={c} cy={c} r={radii[s]} fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="1" />
          {Array.from({ length: count }, (_, i) => {
            const a = (i / count) * Math.PI * 2 - Math.PI / 2
            return <circle key={i} cx={c + radii[s] * Math.cos(a)} cy={c + radii[s] * Math.sin(a)} r="3.6" fill="currentColor" />
          })}
        </g>
      ))}
      <circle cx={c} cy={c} r="14" fill={el.bg} stroke="currentColor" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  )
}

export default Atom
