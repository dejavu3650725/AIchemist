import React from 'react'
import { FAMILIES } from '../data/elements'
import { layoutTable } from '../lib/elements'
import { useL, STR } from '../i18n'

// 사이트에서 읽어 온 그림이 열리지 않으면 저장해 둔 그림으로 바꾼다.
export const swapImage = (e, el) => {
  const img = e.currentTarget
  if (el.imgLocal && !img.dataset.swapped) { img.dataset.swapped = '1'; img.src = el.imgLocal } else { img.style.display = 'none' }
}

// 주기율표. 번호 = 만든 순서, 세로줄 = 족(쓰임), 가로줄 = 주기.
// 칸을 누르면 바로 떠나지 않고, 옆 칸에 그 원소가 펼쳐진다.
function PeriodicTable({ elements, selectedNo, onSelect, bonded = [] }) {
  const L = useL()
  const { placed, rows, lastCol } = layoutTable(elements)
  const nextNo = elements.length + 1
  const selected = placed.find((p) => p.el.no === selectedNo)

  // 다음 원소가 놓일 수 있는 칸: 같은 줄의 오른쪽, 또는 새 주기의 왼쪽부터.
  const isOpen = (r, c) => (r === rows - 1 && c > lastCol) || (r === rows && c <= lastCol)
  const showRows = lastCol >= 0 ? rows + 1 : 1

  // 화살표 글쇠로 표 안을 옮겨 다닌다: 그 방향으로 가장 가까운 원소로 간다.
  const onKeys = (e) => {
    const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]
    if (!step || !selected) return
    const [dr, dc] = step
    const ahead = placed.filter((p) => (dr ? Math.sign(p.row - selected.row) === dr : Math.sign(p.col - selected.col) === dc))
    if (ahead.length === 0) return
    const dist = (p) => (dr
      ? Math.abs(p.row - selected.row) * 10 + Math.abs(p.col - selected.col)
      : Math.abs(p.col - selected.col) * 10 + Math.abs(p.row - selected.row))
    const next = ahead.sort((a, b) => dist(a) - dist(b))[0]
    e.preventDefault()
    onSelect(next.el.no)
    const node = e.currentTarget.querySelector(`[data-no="${next.el.no}"]`)
    if (node) node.focus()
  }
  // 멘델레예프는 빈칸의 원소를 같은 족 바로 위 원소에 '에카-'를 붙여 불렀다.
  const ekaFor = (c) => {
    const above = placed.filter((p) => p.col === c).pop()
    return above ? L.eka(above.el.sym) : ''
  }

  const grid = []
  for (let r = 0; r < showRows; r++) {
    const openRow = r === rows
    grid.push(<div key={`p${r}`} className={`pt-period${openRow ? ' is-open' : ''}`} data-n={r + 1}>{L.period(r + 1)}</div>)
    for (let c = 0; c < FAMILIES.length; c++) {
      const hit = placed.find((p) => p.row === r && p.col === c)
      if (hit) {
        const { el } = hit
        const on = el.no === selectedNo
        grid.push(
          <button
            key={`e${el.no}`}
            type="button"
            className={`pt-el${on ? ' is-on' : ''}${bonded.includes(el.sym) ? ' is-bond' : ''}`}
            aria-pressed={on}
            data-no={el.no}
            aria-label={L.tileLabel(el, c + 1, r + 1)}
            style={{ '--bg': el.bg, color: el.fg, '--d': `${0.3 + (el.no - 1) * 0.09}s` }}
            onClick={() => onSelect(el.no)}
          >
            <span className="pt-no">{el.no}</span>
            <span className="pt-sym" style={el.symStyle}>{el.sym}</span>
            <span className="pt-name">{el.short}</span>
          </button>,
        )
      } else if (isOpen(r, c)) {
        grid.push(<div key={`o${r}-${c}`} className={`pt-open${openRow ? ' is-slim' : ''}`} aria-hidden="true">{ekaFor(c) || nextNo}</div>)
      } else {
        grid.push(<div key={`v${r}-${c}`} className={`pt-void${openRow ? ' is-slim' : ''}`} aria-hidden="true" />)
      }
    }
  }

  return (
    <div className="pt">
      <div className="pt-grid pt-heads">
        <span />
        {FAMILIES.map((f, i) => (
          <div key={f.id} className={`pt-head${selected && selected.col === i ? ' is-on' : ''}`}>
            <div className="pt-group">{L.group(i + 1)}</div>
            <div className="pt-family">{L === STR.en ? f.en.id : f.id}</div>
            <div className="pt-hint">{L === STR.en ? f.en.hint : f.hint}</div>
          </div>
        ))}
      </div>
      <div className="pt-grid" onKeyDown={onKeys}>{grid}</div>
      <div className="pt-key">
        {elements[0] && (
          <div className="key" aria-hidden="true">
            <span className="key-cell" style={{ '--bg': elements[0].bg, color: elements[0].fg }}>
              <span className="pt-no">{elements[0].no}</span>
              <span className="key-sym" style={elements[0].symStyle}>{elements[0].sym}</span>
              <span className="key-name">{elements[0].short}</span>
            </span>
            <span className="key-notes">
              <span>{L.keyNo}<i>{L.keyNoHint}</i></span>
              <span>{L.keySym}</span>
              <span>{L.keyName}</span>
            </span>
          </div>
        )}
        <p className="pt-rule">{L.rule}</p>
      </div>
    </div>
  )
}

export default PeriodicTable
