import React from 'react'
import { useL } from '../i18n'

// 색(hex) → 색상각(0~360)과 채도
const hueOf = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (d < 0.08) return null // 흰색·회색·검정은 빛띠에 선이 없다
  let h
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return (h * 60 + 360) % 360
}

// 방출 스펙트럼: 원소마다 고유한 빛의 선이 있듯, 앱마다 고유한 색이 있다.
// 선의 자리는 실제 스펙트럼처럼 파장 순서다. 왼쪽이 보라(짧은 파장), 오른쪽이 빨강(긴 파장).
function Spectrum({ colors = [] }) {
  const L = useL()
  const lines = colors
    .map((color) => ({ color, hue: hueOf(color) }))
    .filter((l) => l.hue !== null)
    .map((l) => ({ ...l, x: l.hue > 285 ? 0.97 - (360 - l.hue) / 900 : Math.max(0.03, (270 - l.hue) / 270 * 0.94 + 0.03) }))
  if (lines.length === 0) return null
  return (
    <div className="spec-row">
      <span className="spec-label">{L.spectrum}</span>
      <span className="spec-bar" role="img" aria-label={L.specLabel(lines.length)}>
        {lines.map((l) => (
          <i key={l.color} style={{ left: `${(l.x * 100).toFixed(1)}%`, background: l.color, boxShadow: `0 0 10px 1px ${l.color}` }} />
        ))}
      </span>
    </div>
  )
}

export default Spectrum
