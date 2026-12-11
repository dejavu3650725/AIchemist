import React, { useEffect, useRef } from 'react'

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

function ElementCard({ el, order, onEdit, onDelete }) {
  const ref = useReveal()
  const editable = el.source === 'db'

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
      style={{ background: el.bg, color: el.fg, transitionDelay: `${(order % 2) * 0.09}s` }}
    >
      {editable && (
        <div className="card-actions">
          <button type="button" onClick={handleEdit} title="앱 수정하기">수정</button>
          <button type="button" onClick={handleDelete} title="앱 삭제하기">삭제</button>
        </div>
      )}
      <div className="card-img" style={{ background: el.bg }}>
        {el.img
          ? <img src={el.img} alt={`${el.name} 사이트 대표 화면`} loading="lazy" />
          : <span className="card-img-sym" style={el.symStyle}>{el.sym}</span>}
      </div>
      <div className="card-body">
        <span className="card-tile">
          <span className="card-tile-no">{el.no}</span>
          <span className="card-tile-sym" style={el.symStyle}>{el.sym}</span>
        </span>
        <div className="card-text">
          <h3>{el.name}</h3>
          <p>{el.desc}</p>
        </div>
        <span className="card-family">
          {el.family}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        </span>
      </div>
    </a>
  )
}

function AppGrid({ elements, nextNo, showNext, onEditApp, onDeleteApp }) {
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
        <ElementCard key={el.source + el.no + el.name} el={el} order={i} onEdit={onEditApp} onDelete={onDeleteApp} />
      ))}
      {showNext && (
        <div className="card-next">
          <span className="card-next-no">{nextNo}</span>
          <span className="card-next-title">다음 원소의 자리</span>
          <span>새 앱이 나오면 이 번호를 받습니다</span>
        </div>
      )}
    </div>
  )
}

export default AppGrid
