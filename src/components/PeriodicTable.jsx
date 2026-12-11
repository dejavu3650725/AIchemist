import React, { useEffect, useRef } from 'react'
import { FAMILIES } from '../data/elements'
import { layoutTable } from '../lib/elements'

// 사이트에서 읽어 온 그림이 열리지 않으면 저장해 둔 그림으로 바꾼다.
export const swapImage = (e, el) => {
  const img = e.currentTarget
  if (el.imgLocal && !img.dataset.swapped) { img.dataset.swapped = '1'; img.src = el.imgLocal } else { img.style.display = 'none' }
}

// 주기율표. 번호 = 만든 순서, 세로줄 = 족(쓰임), 가로줄 = 주기.
function PeriodicTable({ elements, isLit }) {
  const root = useRef(null)
  const { placed, rows, lastCol } = layoutTable(elements)
  const nextNo = elements.length + 1

  // 화면에 들어오면 칸이 번호 순서대로 올라온다.
  useEffect(() => {
    const node = root.current
    if (!node) return undefined
    if (!('IntersectionObserver' in window)) { node.classList.add('is-in'); return undefined }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { node.classList.add('is-in'); io.disconnect() }
    }, { threshold: 0.15 })
    io.observe(node)
    return () => io.disconnect()
  }, [])

  // 다음 원소가 놓일 수 있는 칸: 같은 줄의 오른쪽, 또는 새 주기의 왼쪽부터.
  const isOpen = (r, c) => (r === rows - 1 && c > lastCol) || (r === rows && c <= lastCol)
  const showRows = lastCol >= 0 ? rows + 1 : 1

  const grid = []
  for (let r = 0; r < showRows; r++) {
    grid.push(<div key={`p${r}`} className="pt-period num">{r + 1}<small>주기</small></div>)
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
            style={{ background: el.bg, color: el.fg, '--i': el.no - 1 }}
          >
            {el.img && <img src={el.img} alt="" loading="lazy" onError={(e) => swapImage(e, el)} />}
            <span className="pt-top">
              <span className="pt-no num">{el.no}</span>
              <span className="pt-made num">{el.made || ''}</span>
            </span>
            <span className="pt-sym" style={el.symStyle}>{el.sym}</span>
            <span className="pt-name">{el.short}</span>
          </a>,
        )
      } else if (isOpen(r, c)) {
        grid.push(<div key={`o${r}-${c}`} className="pt-open num" aria-hidden="true">{nextNo}</div>)
      } else {
        grid.push(<div key={`v${r}-${c}`} className="pt-void" aria-hidden="true" />)
      }
    }
  }

  return (
    <div className="pt" ref={root}>
      <div className="pt-grid pt-heads">
        <span />
        {FAMILIES.map((f, i) => (
          <div key={f.id} className="pt-head">
            <span className="pt-group num">{i + 1}족</span>
            <span className="pt-family">{f.id}</span>
            <span className="pt-hint">{f.hint}</span>
          </div>
        ))}
      </div>
      <div className="pt-grid">{grid}</div>
    </div>
  )
}

export default PeriodicTable
