import React, { useEffect, useState } from 'react'
import { swapImage } from './PeriodicTable'
import { fxFor } from './Intro'
import { useL } from '../i18n'

// 상영 스크린: 고른 원소가 어떻게 생겨났는지를 세 박자로 보여 준다.
//  ① 원소 기호가 크게 찍히고, 하는 일이 한 동작으로 지나간다  ② 그 원소가 지운 불편 한 줄이 뜨고 줄이 그어진다  ③ 실제 화면이 들어와 천천히 다가온다
// 여는 장면 동안과 첫 화면에서는 ① 에 서 있는다 — 처음 보이는 것은 영상이 아니라 원소 기호다.
// 저절로 다음 원소로 넘어간다(App 의 autoplay). 누르면 멈추고, 다시 누르면 이어서 튼다.
export const STAGE_MS = 7000
const BEAT = [1800, 3700] // ② 가 시작하는 때, ③ 이 시작하는 때

function Stage({ el, index, total, playing, onToggle, live = true }) {
  const L = useL()
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) { setBeat(el.img ? 2 : 0); return undefined }
    setBeat(0)
    if (!live) return undefined // 여는 장면이 끝난 뒤에 첫 상영을 시작한다
    // 불편 한 줄이 없는 원소는 기호에서 바로 화면으로 넘어간다. 화면 그림이 없는 원소는 불편 한 줄에서 머문다.
    const a = el.pain ? setTimeout(() => setBeat(1), BEAT[0]) : null
    const b = el.img ? setTimeout(() => setBeat(2), el.pain ? BEAT[1] : BEAT[0]) : null
    return () => { clearTimeout(a); clearTimeout(b) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [el.no, live])
  const accent = (el.spectrum && el.spectrum[0]) || '#fff'
  return (
    <div className={`stage is-beat${beat}`} style={{ '--bg': el.bg, '--fg': el.fg, '--accent': accent }}>
      <div className="st-sym" style={{ color: el.fg }}>
        <i className="st-ring" />
        <span className="st-sym-g" style={el.symStyle}>{el.sym}</span>
        <div className={`st-fx${el.sym === 'Ss' ? ' is-full' : ''}`}>{fxFor(el)}</div>
      </div>
      {beat >= 1 && el.pain && <div className="st-pain" aria-hidden={beat !== 1}>
        <span className="st-pain-k">{L.painNo(el.no)}</span>
        <span className="st-pain-t">
          {/* 낱말마다 가림막 아래에서 튀어 오르고, 줄이 낱말을 차례로 지나가며 그어진다 */}
          {String(el.pain).split(' ').map((w, i) => <span key={i} className="st-w" style={{ '--w': i }}><i>{w}</i></span>)}
        </span>
      </div>}
      {beat >= 2 && el.img && (
        <div className="st-shot">
          <img className="st-shot-bg" src={el.img} alt="" aria-hidden="true" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <img src={el.img} alt={L.shot(el.name)} onError={(e) => swapImage(e, el)} />
        </div>
      )}
      <button type="button" className="st-ctl" onClick={onToggle} aria-label={playing ? L.pause : L.play} aria-pressed={playing}>
        {playing
          ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" fill="currentColor" /><rect x="7" y="1.5" width="3" height="9" fill="currentColor" /></svg>
          : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7-4.5z" fill="currentColor" /></svg>}
        <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
      </button>
      {playing && <i className="st-bar" style={{ animationDuration: `${STAGE_MS}ms` }} />}
    </div>
  )
}

export default Stage
