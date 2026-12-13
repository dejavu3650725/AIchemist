import React, { useLayoutEffect, useState } from 'react'
import { useL } from '../i18n'

// 원소 벽이 다 뒤집힌 뒤 그대로 서 있는 시간. 기호가 한 번 읽히고 나서 흩어진다.
const WALL_HOLD = 1050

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

/* 원소마다 한 동작 — 그 앱이 하는 일을 움직임 하나로 (상영 스크린 Stage.jsx 가 쓴다)
 *  별이 이어진다 · 세 점이 나아간다 · 블록이 붙는다 · 쪽지가 모인다 · 계단이 놓인다 · 글이 써진다 · 필름이 돈다 */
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

// 손으로 그린 동작이 없는 원소는 원자 궤도가 그려지고 전자가 번호만큼 찍힌다 (색은 그 원소의 첫 스펙트럼 색).
export const fxFor = (el) => {
  if (FX[el.sym]) return FX[el.sym]
  const dots = Math.min(10, Math.max(3, el.no || 3))
  const at = (k) => { const a = (k / dots) * Math.PI * 2 + 0.6; const r = k % 2 ? [38, 13] : [24, 22]; return [50 + r[0] * Math.cos(a), 30 + r[1] * Math.sin(a)] }
  return (
    <svg viewBox="0 0 100 60" style={{ color: 'var(--accent)' }}>
      <ellipse className="fx-draw" pathLength="1" cx="50" cy="30" rx="38" ry="13" fill="none" stroke="currentColor" strokeWidth=".7" />
      <ellipse className="fx-draw" pathLength="1" cx="50" cy="30" rx="24" ry="22" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".55" />
      <circle className="fx-pop" style={{ '--k': 0 }} cx="50" cy="30" r="4.2" fill="currentColor" />
      {Array.from({ length: dots }, (_, k) => { const [x, y] = at(k); return <circle key={k} className="fx-pop" style={{ '--k': k + 2 }} cx={x} cy={y} r="1.7" fill="currentColor" /> })}
    </svg>
  )
}

// 들어오자마자: 교실의 불편이 화면에 놓이고, 하나씩 걷히면 그 불편에서 나온 원소가 드러난다.
// 원소가 늘면 벽의 줄이 늘어난다. 마지막 물음 칸이 줄의 남은 자리를 채워서 빈칸이 생기지 않는다.
// 불편 한 줄(pain)이 없는 원소는 벽에 서지 않고, 표가 드러날 때 제자리에서 나타난다.
// 그 원소들이 주기율표의 제자리로 날아가 앉는다. (불편 → 원소, 이 사이트가 하는 일 그대로)
// 화면을 누르거나 아무 글쇠나 누르면 바로 끝난다.
function Intro({ elements, placed = [], selectedNo, onPhase }) {
  const L = useL()
  const [phase, setPhase] = useState('ask') // ask(불편) → turn(원소로 바뀜) → fly(제자리로) → done
  const [boxes, setBoxes] = useState(null)
  const [view, setView] = useState({ w: 0, h: 0 })
  const cols = typeof window !== 'undefined' && window.innerWidth <= 640 ? 2 : 4
  // 벽이 감당하는 칸 수: 넓은 화면 4x4, 좁은 화면 2x6. 물음 칸 하나를 빼고 원소를 세운다.
  const cells = elements.filter((el) => el.pain).slice(0, (cols === 2 ? 12 : 16) - 1)
  const n = cells.length
  // 넓은 화면에서는 벽을 주기율표와 같은 짜임(4족 × 주기)으로 세운다. 그러면 날아갈 때 카드들이 서로 엇갈리지 않고,
  // 벽 전체가 한 덩어리로 줄어들어 표 자리에 앉는다. 빈칸 가운데 가장 긴 가로 줄에 물음을 놓는다.
  const lay = (() => {
    if (cols !== 4) return null // 좁은 화면은 칸이 너무 좁아져 기호가 작아지므로 2열 벽을 그대로 쓴다
    const at = {}
    placed.forEach((p) => { at[p.el.no] = p })
    if (!cells.every((el) => at[el.no])) return null
    const R = Math.max(1, ...placed.map((p) => p.row + 1))
    const taken = new Set(placed.map((p) => `${p.row},${p.col}`))
    let run = null
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < 4; c++) {
        if (taken.has(`${r},${c}`)) continue
        let len = 0
        while (c + len < 4 && !taken.has(`${r},${c + len}`)) len++
        if (!run || len >= run.len) run = { r, c, len }
        c += len
      }
    }
    if (!run) return null
    const blanks = []
    for (let r = 0; r < R; r++) for (let c = 0; c < 4; c++) {
      if (taken.has(`${r},${c}`)) continue
      if (r === run.r && c >= run.c && c < run.c + run.len) continue
      blanks.push({ r, c })
    }
    // 뒤집히는 차례: 번호순이 아니라 표를 읽는 순서(주기별로 왼쪽에서 오른쪽).
    const order = [
      ...cells.map((el, i) => ({ key: i, r: at[el.no].row, c: at[el.no].col })),
      { key: 'ask', r: run.r, c: run.c },
      ...blanks.map((b, j) => ({ key: `b${j}`, r: b.r, c: b.c })),
    ].sort((a, b) => a.r - b.r || a.c - b.c)
    const rank = {}
    order.forEach((o, k) => { rank[o.key] = k })
    return { at, R, run, blanks, rank }
  })()
  const count = lay ? n + 1 + lay.blanks.length : n + 1
  // 칸이 많아져도 걷히고 뒤집히는 데 걸리는 시간은 여덟 칸일 때와 같게 한다.
  const pace = Math.min(1, 8 / Math.max(1, count))
  const ord = (key) => (lay ? lay.rank[key] : key === 'ask' ? n : key)
  const rows = lay ? lay.R : Math.ceil((n + 1) / cols)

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
      timers.push(setTimeout(() => requestAnimationFrame(fly), Math.round(70 * pace * count + 630 + WALL_HOLD)))
    }
    const fly = () => {
      if (over) return
      setBoxes(measure(cells)) // 글꼴이 들어온 뒤의 진짜 자리
      setPhase('fly')
      onPhase('fly')
      timers.push(setTimeout(finish, 1700))
    }
    // 글꼴이 들어와 자리가 정해진 뒤에 날린다 (너무 오래 기다리지는 않는다).
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
    const hold = new Promise((resolve) => { timers.push(setTimeout(resolve, 1150)) })
    const cap = new Promise((resolve) => { timers.push(setTimeout(resolve, 2000)) })
    Promise.race([Promise.all([ready, hold]), cap]).then(turn)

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

  const gw = view.w / (lay ? 4 : cols)
  const gh = view.h / rows
  // i 번째 칸의 자리. 물음 칸(n 번째)은 그 줄의 끝까지 넓게 쓴다.
  const slot = (i, key) => {
    if (lay) {
      // AI 칸은 물음 띠의 첫 칸 하나만 쓴다 — 원소 카드와 같은 크기로 선다 (나머지는 점선 빈칸).
      if (key === 'logo') return { x: lay.run.c * gw, y: lay.run.r * gh, w: gw, h: gh }
      if (i === n) return { x: lay.run.c * gw, y: lay.run.r * gh, w: lay.run.len * gw, h: gh }
      const p = lay.at[cells[i].no]
      return { x: p.col * gw, y: p.row * gh, w: gw, h: gh }
    }
    return { x: (i % cols) * gw, y: Math.floor(i / cols) * gh, w: i === n ? gw * (cols * rows - n) : gw, h: gh }
  }

  // 칸은 벽을 덮는 큰 크기로 그려 두고, 날아갈 때 줄어들며 제자리에 앉는다.
  // (작게 그려서 늘리면 뒤집히고 날아가는 동안 글자가 깨진다. 크게 그려서 줄이면 언제나 또렷하다.)
  const px = (v, k) => (v ? `${(parseFloat(v) * k).toFixed(2)}px` : undefined)
  const geo = (key, i) => {
    const box = boxes[key]
    if (!box) return null
    const s = slot(i, key)
    // 표 짜임의 벽에서는 카드가 잘리지 않게 구역 안에 맞추고(남는 곳은 같은 색으로 번져 채운다), 그 밖에는 구역을 덮는다.
    const k = lay && key !== 'logo' ? Math.min(s.w / box.width, s.h / box.height) : Math.max(s.w / box.width, s.h / box.height) * 1.012
    const W = box.width * k
    const H = box.height * k
    const cx = s.x + s.w / 2
    const cy = s.y + s.h / 2
    return { box, s, k, W, H, cx, cy }
  }
  const styleFor = (key, i) => {
    const g = geo(key, i)
    if (!g) return { display: 'none' }
    const { box, s, k, W, H, cx, cy } = g
    const pad = String(box.pad || '0px').split(' ').map((v) => px(v, k)).join(' ')
    const here = lay && key !== 'logo' ? lay.at[key] : null
    const base = { left: cx - W / 2, top: cy - H / 2, width: W, height: H, padding: pad, '--i': ord(key === 'logo' ? 'ask' : i), '--k': k, '--row': here ? here.row : 0, '--col': here ? here.col : i % cols }
    // 좁은 화면(2열 벽)은 벽과 표의 짜임이 달라, 곧은 길로 가면 카드끼리 지나친다 (벽의 둘째 줄이 표의 첫 줄 자리에 서 있다).
    // 그래서 좁은 화면에서는 날아가지 않는다 — 벽의 카드는 제자리에서 넘어가 사라지고, 표의 카드가 차례로 눌리며 나타난다 (App.css).
    if (phase === 'fly' && lay) {
      const dx = box.left + box.width / 2 - cx
      const dy = box.top + box.height / 2 - cy
      // 줄어드는 것(scale)과 옮겨 가는 것(translate)을 따로 두어, 먼저 카드 크기로 줄고 나서 곧은 길로 제자리에 간다.
      return { ...base, transform: 'none', translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, scale: String(1 / k), clipPath: `inset(${-8 * k}px)` }
    }
    const spill = Math.max(s.w - W, s.h - H) / 2
    if (spill > 0) base.boxShadow = `0 0 0 ${Math.ceil(spill + 2)}px var(--bg)`
    return { ...base, transform: 'perspective(1400px) rotateX(var(--rx, 0deg))', translate: '0px 0px', scale: '1', clipPath: `inset(${(H - s.h) / 2}px ${(W - s.w) / 2}px)` }
  }
  const fontFor = (key, i, f) => { const g = geo(key, i); return g ? px(f, g.k) : undefined }

  const cellFor = (i) => { const s = slot(i); return { left: s.x, top: s.y, width: s.w + 1, height: s.h + 1, '--i': ord(i === n ? 'ask' : i) } }

  return (
    <div className={`intro is-${phase}${lay ? ' is-grid' : ''}`} aria-hidden="true" style={{ '--rows': rows, '--pace': pace }}>
      {/* 표의 빈자리: 원소 벽에서도 빈칸으로 보이게 점선 테두리만 둔다 */}
      {lay && [...lay.blanks, ...Array.from({ length: lay.run.len - 1 }, (_, j) => ({ r: lay.run.r, c: lay.run.c + 1 + j }))].map((b) => (
        <i key={`slot${b.r}-${b.c}`} className="intro-slot" style={{ left: b.c * gw, top: b.r * gh, width: gw, height: gh }} />
      ))}
      {cells.map((el, i) => (
        <div key={el.no} className={`intro-tile${el.no === selectedNo ? ' is-on' : ''}`} style={{ '--bg': el.bg, color: el.fg, ...styleFor(el.no, i) }}>
          <span className="pt-no" style={{ fontSize: boxes[el.no] && fontFor(el.no, i, boxes[el.no].fNo) }}>{el.no}</span>
          <span className="pt-sym" style={{ ...el.symStyle, fontSize: boxes[el.no] && fontFor(el.no, i, boxes[el.no].fSym) }}>{el.sym}</span>
          <span className="pt-name" style={{ fontSize: boxes[el.no] && fontFor(el.no, i, boxes[el.no].fName) }}>{el.short}</span>
        </div>
      ))}
      <div className="intro-tile intro-logo" style={styleFor('logo', n)}>
        <span>AI</span>
      </div>
      {phase !== 'fly' && cells.map((el, i) => (
        <div key={`pain${el.no}`} className="intro-pain" style={cellFor(i)}>
          <span className="intro-pain-label">{L.painNo(el.no)}</span>
          <span className="intro-pain-text">{el.pain}</span>
        </div>
      ))}
      {phase !== 'fly' && lay && lay.blanks.map((b, j) => (
        <div key={`blank${b.r}-${b.c}`} className="intro-pain is-blank" style={{ left: b.c * gw, top: b.r * gh, width: gw + 1, height: gh + 1, '--i': ord(`b${j}`) }} />
      ))}
      {phase !== 'fly' && (
        <div className="intro-pain intro-ask" style={cellFor(n)}>
          <span className="intro-pain-text">{L.ask[0]}<br />{L.ask[1]}</span>
        </div>
      )}
    </div>
  )
}

export default Intro
