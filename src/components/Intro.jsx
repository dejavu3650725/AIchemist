import React, { useEffect, useLayoutEffect, useState } from 'react'
import { useL } from '../i18n'

const measure = (cells) => {
  const boxes = {}
  cells.forEach((el) => {
    const node = document.querySelector(`.pt .pt-el[data-no="${el.no}"]`)
    if (node) {
      const r = node.getBoundingClientRect()
      const size = (q) => { const c = node.querySelector(q); return c ? getComputedStyle(c).fontSize : undefined }
      // 진짜 칸과 글자 크기·여백까지 똑같이 맞춰야 바꿔 설 때 티가 나지 않는다.
      boxes[el.no] = { left: r.left, top: r.top, width: r.width, height: r.height, pad: getComputedStyle(node).padding, fNo: size('.pt-no'), fSym: size('.pt-sym'), fName: size('.pt-name') }
    }
  })
  const logo = document.querySelector('.logo-ai')
  if (logo) boxes.logo = logo.getBoundingClientRect()
  return boxes
}

/* ── 여는 필름 ─────────────────────────────────────────────
 *  원소 하나가 화면 하나를 통째로 쓴다. 불편 한 줄이 먼저 뜨고, 기호가 크게 찍히고, 그 앱이 하는 일이 한 동작으로 지나간다.
 *  (별이 이어진다 · 세 점이 나아간다 · 블록이 붙는다 · 쪽지가 모인다 · 계단이 놓인다 · 글이 써진다 · 필름이 돈다)
 *  일곱 컷이 끝나면 모두 한 벽에 서고, 주기율표의 제자리로 날아간다. */
const SHOT_MS = 680

export const FX = {
  Ss: (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <path className="fx-draw" pathLength="1" d="M14 30 L34 18 L52 34 L72 22 L88 40 M52 34 L44 62 L66 74 L88 40 M44 62 L20 72" fill="none" stroke="#FFD43B" strokeWidth=".5" />
      {[[14, 30], [34, 18], [52, 34], [72, 22], [88, 40], [44, 62], [66, 74], [20, 72]].map(([x, y], i) => <circle key={i} className="fx-pop" style={{ '--k': i }} cx={x} cy={y} r={i % 3 === 0 ? 1.5 : 1} fill="#fff" />)}
    </svg>
  ),
  Fw: (
    <svg viewBox="0 0 100 60">
      {[['#E5432D', 16], ['#F2B705', 30], ['#2F6BE0', 44]].map(([c, y], i) => <circle key={c} className="fx-run" style={{ '--k': i }} cx="8" cy={y} r="6" fill={c} />)}
    </svg>
  ),
  Pc: (
    <svg viewBox="0 0 100 60">
      <path d="M14 44h72v11H14z" fill="#35E0C2" />
      <path className="fx-snap" d="M14 31h72v11H52l-3 4h-7l-3-4H14z" fill="#8ad000" />
      <path className="fx-snap fx-snap2" d="M14 18h48v11H52l-3 4h-7l-3-4H14z" fill="#ffffff" />
    </svg>
  ),
  Ds: (
    <svg viewBox="0 0 100 60">
      {[[2, 4, 26, 18], [80, 2, 43, 18], [84, 30, 60, 18], [4, 48, 26, 31], [46, 50, 43, 31], [82, 50, 60, 31]].map(([x, y, tx, ty], i) => (
        <rect key={i} className="fx-gather" style={{ '--x': `${tx - x}px`, '--y': `${ty - y}px`, '--k': i }} x={x} y={y} width="15" height="11" rx="2" fill={['#FFB347', '#FF6FA3', '#9B8CFF'][i % 3]} />
      ))}
    </svg>
  ),
  Ud: (
    <svg viewBox="0 0 100 60">
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} className="fx-step" style={{ '--k': i }} x={8 + i * 17.5} y={48 - i * 10} width="15.5" height={10 + i * 10} fill={['#9BE7FF', '#B5CFFF', '#C9B6FF', '#E4C6D2', '#FFD6A5'][i]} />)}
    </svg>
  ),
  Ih: (
    <svg viewBox="0 0 100 60">
      <rect className="fx-type" x="6" y="16" width="88" height="8" rx="1.5" fill="#17171C" />
      <rect className="fx-type fx-type2" x="6" y="32" width="60" height="8" rx="1.5" fill="#FF4A1C" />
      <rect className="fx-caret" x="69" y="30" width="3" height="12" fill="#17171C" />
    </svg>
  ),
  Im: (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice">
      <g className="fx-film">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <g key={i} transform={`translate(${i * 30} 0)`}><rect x="0" y="14" width="27" height="32" fill="#1c1c1c" /><rect x="3" y="19" width="21" height="22" fill={['#FF4A1C', '#1FA38A', '#ffffff'][i % 3]} /></g>)}
      </g>
    </svg>
  ),
}

function Reel({ cells, onEnd }) {
  const L = useL()
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => { if (i + 1 < cells.length) setI(i + 1); else onEnd() }, SHOT_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])
  const shot = (k, under) => {
    const el = cells[k]
    return (
      <div key={el.no} className={`reel${under ? ' is-under' : ''}`} style={{ '--bg': el.bg, color: el.fg }}>
        <div className={`reel-fx${el.sym === 'Ss' ? ' is-full' : ''}`}>{FX[el.sym]}</div>
        <span className="reel-no">{String(el.no).padStart(2, '0')}<i> / {String(cells.length).padStart(2, '0')}</i></span>
        <span className="reel-pain">{el.pain || el.desc}</span>
        <span className="reel-sym" style={el.symStyle}>{el.sym}</span>
        <span className="reel-name">{el.short}</span>
      </div>
    )
  }
  return (
    <div className="reel-wrap">
      {i > 0 && shot(i - 1, true)}
      {shot(i, false)}
      <div className="reel-ticks">{cells.map((el, k) => <i key={el.no} className={k <= i ? 'on' : ''} />)}</div>
      <span className="reel-skip">{L.skip || '눌러서 건너뛰기'}</span>
    </div>
  )
}

// 들어오자마자: 교실의 불편 일곱 가지가 화면에 놓이고, 하나씩 걷히면 그 불편에서 나온 원소가 드러난다.
// 그 원소들이 주기율표의 제자리로 날아가 앉는다. (불편 → 원소, 이 사이트가 하는 일 그대로)
// 화면을 누르거나 아무 글쇠나 누르면 바로 끝난다.
function Intro({ elements, selectedNo, onPhase }) {
  const [phase, setPhase] = useState('reel') // reel(여는 필름) → turn(한 벽에 선다) → fly(제자리로) → done
  const [boxes, setBoxes] = useState(null)
  const [view, setView] = useState({ w: 0, h: 0 })
  const cells = elements.slice(0, 7)
  const reelEnd = React.useRef(null)

  useLayoutEffect(() => {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const first = measure(cells)
    if (still || window.scrollY > 4 || Object.keys(first).length < cells.length + 1) {
      setPhase('done'); onPhase('done'); return undefined
    }
    setView({ w: window.innerWidth, h: window.innerHeight })
    setBoxes(first)
    onPhase('wall')
    // 여는 장면 동안 화면이 밀리지 않게 굴림만 막는다. (스크롤 막대를 없애면 화면 폭이 달라져 좌우로 흔들린다.)
    const hold0 = (e) => e.preventDefault()
    window.addEventListener('wheel', hold0, { passive: false })
    window.addEventListener('touchmove', hold0, { passive: false })
    const release = () => { window.removeEventListener('wheel', hold0); window.removeEventListener('touchmove', hold0) }

    let over = false
    reelEnd.current = null
    const timers = []
    const finish = () => {
      if (over) return
      over = true
      timers.forEach(clearTimeout)
      release()
      setPhase('done')
      onPhase('done')
    }
    const turn = () => {
      if (over) return
      setPhase('turn')
      timers.push(setTimeout(() => requestAnimationFrame(fly), 560))
    }
    const fly = () => {
      if (over) return
      setBoxes(measure(cells)) // 글꼴이 들어온 뒤의 진짜 자리
      setPhase('fly')
      onPhase('fly')
      timers.push(setTimeout(finish, 1450))
    }
    // 글꼴이 들어와 자리가 정해진 뒤에 날린다 (너무 오래 기다리지는 않는다).
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
    const hold = new Promise((resolve) => { timers.push(setTimeout(resolve, 1600)) })
    const cap = new Promise((resolve) => { timers.push(setTimeout(resolve, 2400)) })
    // 이 탭에서 이미 필름을 봤으면 다시 틀지 않고, 벽에서 바로 날린다.
    let seen = false
    try { seen = sessionStorage.getItem('aich-reel') === '1'; sessionStorage.setItem('aich-reel', '1') } catch { /* 저장소를 못 쓰면 매번 튼다 */ }
    if (seen) { setPhase('turn'); Promise.race([Promise.all([ready, hold]), cap]).then(() => { if (!over) requestAnimationFrame(fly) }) }
    else { reelEnd.current = () => Promise.race([ready, new Promise((r) => { timers.push(setTimeout(r, 600)) })]).then(turn) }

    window.addEventListener('pointerdown', finish)
    window.addEventListener('keydown', finish)
    return () => {
      window.removeEventListener('pointerdown', finish)
      window.removeEventListener('keydown', finish)
      timers.forEach(clearTimeout)
      release()
    }
    // 처음 한 번만 실행한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (phase === 'done' || !boxes) return null

  const cols = view.w <= 640 ? 2 : 4
  const rows = 8 / cols
  const gw = view.w / cols
  const gh = view.h / rows

  // 칸은 처음부터 제자리에 있고, 벽일 때만 크게 부풀려 화면의 한 구역을 덮는다.
  const styleFor = (key, i) => {
    const box = boxes[key]
    if (!box) return { display: 'none' }
    const base = { left: box.left, top: box.top, width: box.width, height: box.height, padding: box.pad, '--i': i }
    if (phase === 'fly') return { ...base, transform: 'none', clipPath: 'inset(-4px -4px -12px -4px)' }
    const cover = Math.max(gw / box.width, gh / box.height) * 1.012
    const dx = (i % cols) * gw + gw / 2 - (box.left + box.width / 2)
    const dy = Math.floor(i / cols) * gh + gh / 2 - (box.top + box.height / 2)
    const cutX = (box.width - gw / cover) / 2
    const cutY = (box.height - gh / cover) / 2
    return { ...base, transform: `translate(${dx}px, ${dy}px) scale(${cover})`, clipPath: `inset(${cutY}px ${cutX}px)` }
  }

  return (
    <div className={`intro is-${phase}`} aria-hidden="true">
      {cells.map((el, i) => (
        <div key={el.no} className={`intro-tile${el.no === selectedNo ? ' is-on' : ''}`} style={{ '--bg': el.bg, color: el.fg, ...styleFor(el.no, i) }}>
          <span className="pt-no" style={{ fontSize: boxes[el.no] && boxes[el.no].fNo }}>{el.no}</span>
          <span className="pt-sym" style={{ ...el.symStyle, fontSize: boxes[el.no] && boxes[el.no].fSym }}>{el.sym}</span>
          <span className="pt-name" style={{ fontSize: boxes[el.no] && boxes[el.no].fName }}>{el.short}</span>
        </div>
      ))}
      <div className="intro-tile intro-logo" style={styleFor('logo', 7)}>
        <span>AI</span>
      </div>
      {phase === 'reel' && <Reel cells={cells} onEnd={() => { if (reelEnd.current) reelEnd.current() }} />}
    </div>
  )
}

export default Intro
