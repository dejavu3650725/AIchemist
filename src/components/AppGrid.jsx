import React, { useEffect, useRef } from 'react'
import { swapImage } from './PeriodicTable'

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
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  return ref
}

function ElementCard({ el, order, canManage, onEdit, onDelete }) {
  const ref = useReveal()
  const editable = canManage && el.source === 'db'

  const handleDelete = (e) => {
    e.preventDefault()
    if (window.confirm(`"${el.name}"을(를) 목록에서 지울까요? 되돌릴 수 없습니다.`)) onDelete(el.raw.appId)
  }
  const handleEdit = (e) => {
    e.preventDefault()
    onEdit(el.raw)
  }

  return (
    <a
      ref={ref}
      className="card"
      href={el.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ transitionDelay: `${(order % 2) * 0.09}s` }}
    >
      {editable && (
        <div className="card-actions">
          <button type="button" onClick={handleEdit} title="앱 수정하기">수정</button>
          <button type="button" onClick={handleDelete} title="앱 삭제하기">삭제</button>
        </div>
      )}
      <div className="card-img" style={{ background: el.bg, color: el.fg }}>
        {el.img
          ? <img src={el.img} alt={`${el.name} 사이트 대표 화면`} loading="lazy" onError={(e) => swapImage(e, el)} />
          : <span className="card-img-sym" style={el.symStyle}>{el.sym}</span>}
      </div>
      <div className="card-body">
        <span className="card-no"><span className="num">{String(el.no).padStart(2, '0')}</span> {el.family}</span>
        <div className="card-text">
          <h3>{el.name}</h3>
          <p>{el.desc}</p>
        </div>
        <span className="card-family">열기 <i aria-hidden="true">↗</i></span>
      </div>
    </a>
  )
}

function AppGrid({ elements, canManage, onEditApp, onDeleteApp }) {
  if (elements.length === 0) {
    return (
      <div className="empty-state">
        <p>찾는 원소가 없습니다. 다른 낱말로 찾거나 족을 바꿔 보세요.</p>
      </div>
    )
  }

  return (
    <div className="cards">
      {elements.map((el, i) => (
        <ElementCard key={el.source + el.no + el.name} el={el} order={i} canManage={canManage} onEdit={onEditApp} onDelete={onDeleteApp} />
      ))}
    </div>
  )
}

export default AppGrid
