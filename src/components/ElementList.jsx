import React, { useEffect, useRef } from 'react'
import { FAMILIES } from '../data/elements'
import { swapImage } from './PeriodicTable'
import { useL } from '../i18n'

// 화면에 들어올 때 한 번 떠오르게 한다.
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (!('IntersectionObserver' in window)) { node.classList.add('is-in'); return undefined }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target) }
      })
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  return ref
}

function Row({ el, period }) {
  const ref = useReveal()
  const L = useL()
  const group = FAMILIES.findIndex((f) => f.id === el.family) + 1
  return (
    <article ref={ref} className="row" id={`el-${el.no}`}>
      <a className="row-img" href={el.url} target="_blank" rel="noopener noreferrer" style={{ background: el.bg, color: el.fg }} aria-label={L.openLabel(el.name)}>
        {el.img
          ? <img src={el.img} alt={L.shot(el.name)} loading="lazy" onError={(e) => swapImage(e, el)} />
          : <span className="panel-img-sym" style={el.symStyle}>{el.sym}</span>}
      </a>
      <div className="row-text">
        <div className="panel-head">
          <span className="panel-tile" style={{ '--bg': el.bg, color: el.fg }}>
            <span className="panel-tile-no">{el.no}</span>
            <span className="panel-tile-sym" style={el.symStyle}>{el.sym}</span>
          </span>
          <div>
            <h3>{el.name}</h3>
            <p className="panel-facts">
              <span>{L.groupValue(group, el.familyLabel)}</span>
              <span>{L.period(period)}</span>
              {el.made && <span>{el.made}</span>}
            </p>
          </div>
        </div>
        {el.pain && (
          <p className="row-pain"><b>{L.pain}</b>{el.pain}</p>
        )}
        <p className="row-desc">{el.pain && <b>{L.so}</b>}{el.desc}</p>
        <a className="btn-main" href={el.url} target="_blank" rel="noopener noreferrer">
          {L.open}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        </a>
      </div>
    </article>
  )
}

// 원소의 성질: 표를 누르지 않아도, 내려가면 원소가 번호 순서대로 하나씩 나온다.
function ElementList({ placed }) {
  return (
    <div className="rows">
      {placed.map((p) => <Row key={p.el.source + p.el.no} el={p.el} period={p.row + 1} />)}
    </div>
  )
}

export default ElementList
