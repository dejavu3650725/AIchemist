import React, { useState } from 'react'
import { FAMILIES } from '../data/elements'
import { layoutTable } from '../lib/elements'

// 첫 화면의 주기율표. 번호 = 만든 순서, 세로줄 = 족(쓰임), 가로줄 = 주기.
function PeriodicTable({ elements, isLit }) {
  const [focus, setFocus] = useState(null)
  const { placed, rows, lastCol } = layoutTable(elements)
  const nextNo = elements.length + 1

  // 다음 원소가 놓일 수 있는 칸: 같은 줄의 오른쪽, 또는 새 주기의 왼쪽부터.
  const isOpen = (r, c) => (r === rows - 1 && c > lastCol) || (r === rows && c <= lastCol)
  const showRows = lastCol >= 0 ? rows + 1 : 1
  const focused = focus ? placed.find((p) => p.el.no === focus) : null

  const grid = []
  for (let r = 0; r < showRows; r++) {
    grid.push(<div key={`p${r}`} className="pt-period">{r + 1}주기</div>)
    for (let c = 0; c < FAMILIES.length; c++) {
      const hit = placed.find((p) => p.row === r && p.col === c)
      if (hit) {
        const { el } = hit
        grid.push(
          <a
            key={`e${el.no}`}
            className={`pt-el${isLit(el) ? '' : ' is-dim'}`}
            href={el.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${el.no}번 ${el.name}, ${c + 1}족 ${el.family}, ${r + 1}주기`}
            style={{ background: el.bg, color: el.fg, animationDelay: `${0.45 + (el.no - 1) * 0.14}s, 2.4s` }}
            onMouseEnter={() => setFocus(el.no)}
            onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(el.no)}
            onBlur={() => setFocus(null)}
          >
            <span className="pt-no">{el.no}</span>
            <span className="pt-sym" style={el.symStyle}>{el.sym}</span>
            <span className="pt-name">{el.short}</span>
          </a>,
        )
      } else if (isOpen(r, c)) {
        grid.push(<div key={`o${r}-${c}`} className="pt-open" aria-hidden="true">{nextNo}</div>)
      } else {
        grid.push(<div key={`v${r}-${c}`} className="pt-void" aria-hidden="true" />)
      }
    }
  }

  return (
    <div className="pt">
      <svg className="pt-bolt" viewBox="0 0 560 56" aria-hidden="true">
        <path d="M6 36 L170 36 L198 8 L240 50 L276 22 L300 36 L554 36" fill="none" stroke="#FF7A59" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="520" />
      </svg>

      <div className="pt-grid pt-heads">
        <span />
        {FAMILIES.map((f, i) => (
          <div key={f.id} className={`pt-head${focused && focused.col === i ? ' is-on' : ''}`}>
            <div className="pt-group">{i + 1}족</div>
            <div className="pt-family">{f.id}</div>
            <div className="pt-hint">{f.hint}</div>
          </div>
        ))}
      </div>

      <div className="pt-grid">{grid}</div>

      <div className="pt-read" aria-live="polite">
        {focused ? (
          <>
            <p className="pt-read-top">
              <b>{focused.el.no}번 {focused.el.name}</b>
              <span>{focused.col + 1}족 {focused.el.family}</span>
              <span>{focused.row + 1}주기</span>
              {focused.el.made && <span>{focused.el.made}</span>}
            </p>
            <p className="pt-read-desc">{focused.el.desc}</p>
          </>
        ) : (
          <>
            <p className="pt-read-top"><b>읽는 법</b></p>
            <p className="pt-read-desc">
              번호는 만든 순서입니다. 쓰임이 닮은 원소는 같은 족에 서고, 지나온 족으로 돌아가면 새 주기가 시작됩니다. 점선 칸은 다음 원소가 놓일 수 있는 자리입니다.
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default PeriodicTable
