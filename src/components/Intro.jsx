import React, { useLayoutEffect, useState } from 'react'

const measure = (cells) => {
  const boxes = {}
  cells.forEach((el) => {
    const node = document.querySelector(`.pt .pt-el[data-no="${el.no}"]`)
    if (node) boxes[el.no] = node.getBoundingClientRect()
  })
  const logo = document.querySelector('.hd-logo svg')
  if (logo) boxes.logo = logo.getBoundingClientRect()
  return boxes
}

// 들어오자마자: 교실의 불편 일곱 가지가 화면에 놓이고, 하나씩 걷히면 그 불편에서 나온 원소가 드러난다.
// 그 원소들이 주기율표의 제자리로 날아가 앉는다. (불편 → 원소, 이 사이트가 하는 일 그대로)
// 화면을 누르거나 아무 글쇠나 누르면 바로 끝난다.
function Intro({ elements, onPhase }) {
  const [phase, setPhase] = useState('ask') // ask(불편) → turn(원소로 바뀜) → fly(제자리로) → done
  const [boxes, setBoxes] = useState(null)
  const [view, setView] = useState({ w: 0, h: 0 })
  const cells = elements.slice(0, 7)

  useLayoutEffect(() => {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const first = measure(cells)
    if (still || window.scrollY > 4 || Object.keys(first).length < cells.length + 1) {
      setPhase('done'); onPhase('done'); return undefined
    }
    setView({ w: window.innerWidth, h: window.innerHeight })
    setBoxes(first)
    onPhase('wall')
    document.documentElement.style.overflow = 'hidden'

    let over = false
    const timers = []
    const finish = () => {
      if (over) return
      over = true
      timers.forEach(clearTimeout)
      document.documentElement.style.overflow = ''
      setPhase('done')
      onPhase('done')
    }
    const turn = () => {
      if (over) return
      setPhase('turn')
      timers.push(setTimeout(() => requestAnimationFrame(fly), 1150))
    }
    const fly = () => {
      if (over) return
      setBoxes(measure(cells)) // 글꼴이 들어온 뒤의 진짜 자리
      setPhase('fly')
      onPhase('fly')
      timers.push(setTimeout(finish, 1400))
    }
    // 글꼴이 들어와 자리가 정해진 뒤에 날린다 (너무 오래 기다리지는 않는다).
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
    const hold = new Promise((resolve) => { timers.push(setTimeout(resolve, 2100)) })
    const cap = new Promise((resolve) => { timers.push(setTimeout(resolve, 3000)) })
    Promise.race([Promise.all([ready, hold]), cap]).then(turn)

    window.addEventListener('pointerdown', finish)
    window.addEventListener('keydown', finish)
    return () => {
      window.removeEventListener('pointerdown', finish)
      window.removeEventListener('keydown', finish)
      timers.forEach(clearTimeout)
      document.documentElement.style.overflow = ''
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
    const base = { left: box.left, top: box.top, width: box.width, height: box.height, '--i': i }
    if (phase === 'fly') return { ...base, transform: 'none', clipPath: 'inset(-14px)' }
    const cover = Math.max(gw / box.width, gh / box.height) * 1.012
    const dx = (i % cols) * gw + gw / 2 - (box.left + box.width / 2)
    const dy = Math.floor(i / cols) * gh + gh / 2 - (box.top + box.height / 2)
    const cutX = (box.width - gw / cover) / 2
    const cutY = (box.height - gh / cover) / 2
    return { ...base, transform: `translate(${dx}px, ${dy}px) scale(${cover})`, clipPath: `inset(${cutY}px ${cutX}px)` }
  }

  const cellFor = (i) => ({ left: (i % cols) * gw, top: Math.floor(i / cols) * gh, width: gw + 1, height: gh + 1, '--i': i })

  return (
    <div className={`intro is-${phase}`} aria-hidden="true">
      {cells.map((el, i) => (
        <div key={el.no} className="intro-tile" style={{ background: el.bg, color: el.fg, ...styleFor(el.no, i) }}>
          <span className="pt-no">{el.no}</span>
          <span className="pt-sym" style={el.symStyle}>{el.sym}</span>
          <span className="pt-name">{el.short}</span>
        </div>
      ))}
      <div className="intro-tile intro-logo" style={styleFor('logo', 7)}>
        <svg viewBox="0 0 24 24"><path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF7A59" stroke="#1c1c1c" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </div>
      {phase !== 'fly' && cells.map((el, i) => (
        <div key={`pain${el.no}`} className="intro-pain" style={cellFor(i)}>
          <span className="intro-pain-label">불편 {el.no}</span>
          <span className="intro-pain-text">{el.pain || el.desc}</span>
        </div>
      ))}
      {phase !== 'fly' && (
        <div className="intro-pain intro-ask" style={cellFor(7)}>
          <span className="intro-pain-text">교실에서 이런 불편,<br />겪어 보셨나요?</span>
        </div>
      )}
    </div>
  )
}

export default Intro
