import React from 'react'
import { FAMILIES } from '../data/elements'
import { swapImage } from './PeriodicTable'
import Atom, { shellsFor } from './Atom'
import Spectrum from './Spectrum'

// 원소의 성질: 주기율표에서 고른 원소 하나를 펼쳐 보여 준다.
function ElementPanel({ el, period, isNewest, partners, onSelect, canManage, onEdit, onDelete }) {
  if (!el) return null
  const group = FAMILIES.findIndex((f) => f.id === el.family) + 1
  const editable = canManage && el.source === 'db'
  const remove = () => {
    if (window.confirm(`"${el.name}"을(를) 목록에서 지울까요? 되돌릴 수 없습니다.`)) onDelete(el.raw.appId)
  }

  return (
    <aside className="panel" aria-live="polite">
      <p className="panel-label">{isNewest ? '가장 최근 원소' : '고른 원소'}</p>
      <div className="panel-card" key={el.no}>
        <div className="panel-img" style={{ background: el.bg, color: el.fg }}>
          {el.img
            ? <img src={el.img} alt={`${el.name} 사이트 대표 화면`} onError={(e) => swapImage(e, el)} />
            : <span className="panel-img-sym" style={el.symStyle}>{el.sym}</span>}
        </div>
        <div className="panel-body">
          <div className="panel-head">
            <span className="panel-tile" style={{ '--bg': el.bg, color: el.fg }}>
              <span className="panel-tile-no">{el.no}</span>
              <span className="panel-tile-sym" style={el.symStyle}>{el.sym}</span>
            </span>
            <h2>{el.name}</h2>
            <Atom el={el} />
          </div>
          <p className="panel-desc">{el.desc}</p>
          <div className="panel-actions">
            <a className="btn-main" href={el.url} target="_blank" rel="noopener noreferrer">
              앱 열기
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
            {editable && (
              <>
                <button type="button" className="btn-sub" onClick={() => onEdit(el.raw)}>수정</button>
                <button type="button" className="btn-sub" onClick={remove}>삭제</button>
              </>
            )}
          </div>
          <dl className="sheet">
            <div><dt>원자 번호</dt><dd>{el.no}</dd></div>
            <div><dt>족</dt><dd>{group}족 {el.family}</dd></div>
            <div><dt>주기</dt><dd>{period}주기</dd></div>
            {el.made && <div><dt>합성</dt><dd>{el.made}</dd></div>}
            <div><dt>전자 배치</dt><dd>{shellsFor(el.no).join(', ')}</dd></div>
          </dl>
          <Spectrum colors={el.spectrum} />
          {partners.length > 0 && (
            <div className="bond">
              <span className="bond-label">결합</span>
              <span className="bond-list">
                {partners.map((p) => (
                  <button key={p.no} type="button" className="bond-chip" style={{ '--bg': p.bg, color: p.fg }} onClick={() => onSelect(p.no)} aria-label={`${p.name} 보기`}>
                    <span style={p.symStyle}>{p.sym}</span>
                  </button>
                ))}
              </span>
              <span className="bond-note">{el.bond.note}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default ElementPanel
