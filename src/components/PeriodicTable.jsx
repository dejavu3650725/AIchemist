import React from 'react'
import { FAMILIES } from '../data/elements'
import { layoutTable } from '../lib/elements'

// 사이트에서 읽어 온 그림이 열리지 않으면 저장해 둔 그림으로 바꾼다.
export const swapImage = (e, el) => {
  const img = e.currentTarget
  if (el.imgLocal && !img.dataset.swapped) { img.dataset.swapped = '1'; img.src = el.imgLocal } else { img.style.display = 'none' }
}

// 주기율표. 번호 = 만든 순서, 세로줄 = 족(쓰임), 가로줄 = 주기.
// 칸을 누르면 바로 떠나지 않고, 옆 칸에 그 원소가 펼쳐진다.
function PeriodicTable({ elements, selectedNo, onSelect }) {
  const { placed, rows, lastCol } = layoutTable(elements)
  const nextNo = elements.length + 1
  const selected = placed.find((p) => p.el.no === selectedNo)

  // 다음 원소가 놓일 수 있는 칸: 같은 줄의 오른쪽, 또는 새 주기의 왼쪽부터.
  const isOpen = (r, c) => (r === rows - 1 && c > lastCol) || (r === rows && c <= lastCol)
  const showRows = lastCol >= 0 ? rows + 1 : 1

  const grid = []
  for (let r = 0; r < showRows; r++) {
    const openRow = r === rows
    grid.push(<div key={`p${r}`} className={`pt-period${openRow ? ' is-open' : ''}`}>{r + 1}주기</div>)
    for (let c = 0; c < FAMILIES.length; c++) {
      const hit = placed.find((p) => p.row === r && p.col === c)
      if (hit) {
        const { el } = hit
        const on = el.no === selectedNo
        grid.push(
          <button
            key={`e${el.no}`}
            type="button"
            className={`pt-el${on ? ' is-on' : ''}`}
            aria-pressed={on}
            data-no={el.no}
            aria-label={`${el.no}번 ${el.name}, ${c + 1}족 ${el.family}, ${r + 1}주기`}
            style={{ background: el.bg, color: el.fg, '--d': `${0.35 + (el.no - 1) * 0.11}s` }}
            onClick={() => onSelect(el.no)}
          >
            <span className="pt-no">{el.no}</span>
            <span className="pt-sym" style={el.symStyle}>{el.sym}</span>
            <span className="pt-name">{el.short}</span>
          </button>,
        )
      } else if (isOpen(r, c)) {
        grid.push(<div key={`o${r}-${c}`} className={`pt-open${openRow ? ' is-slim' : ''}`} aria-hidden="true">{nextNo}</div>)
      } else {
        grid.push(<div key={`v${r}-${c}`} className="pt-void" aria-hidden="true" />)
      }
    }
  }

  return (
    <div className="pt">
      <div className="pt-grid pt-heads">
        <span />
        {FAMILIES.map((f, i) => (
          <div key={f.id} className={`pt-head${selected && selected.col === i ? ' is-on' : ''}`}>
            <div className="pt-group">{i + 1}족</div>
            <div className="pt-family">{f.id}</div>
            <div className="pt-hint">{f.hint}</div>
          </div>
        ))}
      </div>
      <div className="pt-grid">{grid}</div>
      <p className="pt-rule">
        번호는 만든 순서입니다. 쓰임이 닮은 원소는 같은 족에 서고, 지나온 족으로 돌아가면 새 주기가 시작됩니다. 점선 칸은 다음 원소의 자리입니다. 칸을 누르면 옆에 펼쳐지고, 아래로 내려가면 하나씩 나옵니다.
      </p>
    </div>
  )
}

export default PeriodicTable
