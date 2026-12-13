import React from 'react'
import { FAMILIES } from '../data/elements'
import Stage from './Stage'
import Atom, { shellsFor } from './Atom'
import Spectrum from './Spectrum'
import { useL } from '../i18n'

// 원소의 성질: 주기율표에서 고른 원소 하나를 펼쳐 보여 준다.
function ElementPanel({ el, period, isNewest, partners, onSelect, canManage, onEdit, onDelete, index = 0, total = 1, playing = false, onToggle, live = true }) {
  const L = useL()
  if (!el) return null
  const group = FAMILIES.findIndex((f) => f.id === el.family) + 1
  const editable = canManage && el.source === 'db'
  const remove = () => {
    if (window.confirm(L.confirmRemove(el.name))) onDelete(el.raw.appId)
  }

  return (
    <aside className="panel" aria-live="polite">
      <p className="panel-label">{playing ? L.playing : isNewest ? L.newest : L.picked}</p>
      <div className="panel-card" key={el.no}>
        <div className="panel-img"><Stage el={el} index={index} total={total} playing={playing} onToggle={onToggle} live={live} /></div>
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
              {L.open}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
            {editable && (
              <>
                <button type="button" className="btn-sub" onClick={() => onEdit(el.raw)}>{L.edit}</button>
                <button type="button" className="btn-sub" onClick={remove}>{L.remove}</button>
              </>
            )}
          </div>
        </div>
        <div className="panel-more">
          <dl className="sheet">
            <div><dt>{L.sNo}</dt><dd>{el.no}</dd></div>
            <div><dt>{L.sGroup}</dt><dd>{L.groupValue(group, el.familyLabel)}</dd></div>
            <div><dt>{L.sPeriod}</dt><dd>{L.periodValue(period)}</dd></div>
            {el.made && <div><dt>{L.sMade}</dt><dd>{el.made}</dd></div>}
            <div><dt>{L.sShells}</dt><dd>{shellsFor(el.no).join(', ')}</dd></div>
          </dl>
          <Spectrum colors={el.spectrum} />
          {partners.length > 0 && (
            <div className="bond">
              <span className="bond-label">{L.bonds}</span>
              <span className="bond-list">
                {partners.map((p) => (
                  <button key={p.no} type="button" className="bond-chip" style={{ '--bg': p.bg, color: p.fg }} onClick={() => onSelect(p.no)} aria-label={L.viewLabel(p.name)}>
                    <span style={p.symStyle}>{p.sym}</span>
                  </button>
                ))}
              </span>
              <span className="bond-note">{el.bond.note}</span>
            </div>
          )}
          {/* 결합이 없는 원소도 같은 높이를 차지하게 해서, 원소가 바뀔 때 스크린 크기가 흔들리지 않게 한다 */}
          {partners.length === 0 && <div className="bond is-empty" aria-hidden="true" />}
        </div>
      </div>
    </aside>
  )
}

export default ElementPanel
