import React, { useLayoutEffect, useState } from 'react'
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

// 들어오자마자: 교실의 불편 일곱 가지가 화면에 놓이고, 하나씩 걷히면 그 불편에서 나온 원소가 드러난다.
// 그 원소들이 주기율표의 제자리로 날아가 앉는다. (불편 → 원소, 이 사이트가 하는 일 그대로)
// 화면을 누르거나 아무 글쇠나 누르면 바로 끝난다.
function Intro({ elements, selectedNo, onPhase }) {
  const L = useL()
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
      timers.push(setTimeout(() => requestAnimationFrame(fly), 980))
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

  const cellFor = (i) => ({ left: (i % cols) * gw, top: Math.floor(i / cols) * gh, width: gw + 1, height: gh + 1, '--i': i })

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
      {phase !== 'fly' && cells.map((el, i) => (
        <div key={`pain${el.no}`} className="intro-pain" style={cellFor(i)}>
          <span className="intro-pain-label">{L.painNo(el.no)}</span>
          <span className="intro-pain-text">{el.pain || el.desc}</span>
        </div>
      ))}
      {phase !== 'fly' && (
        <div className="intro-pain intro-ask" style={cellFor(7)}>
          <span className="intro-pain-text">{L.ask[0]}<br />{L.ask[1]}</span>
        </div>
      )}
    </div>
  )
}

export default Intro
