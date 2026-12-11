import React, { useEffect, useState } from 'react'

export const Bolt = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF7A59" />
  </svg>
)

function Header({ onOpenAdmin }) {
  // 어두운 첫 화면 위에서는 투명하게, 내려오면 종이색으로 바뀐다.
  const [onDark, setOnDark] = useState(true)
  useEffect(() => {
    const check = () => setOnDark(window.scrollY < window.innerHeight - 70)
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  return (
    <header className={`hd${onDark ? ' on-dark' : ''}`}>
      <a className="hd-logo" href="#top">
        <Bolt />
        <b>AIchemist</b>
      </a>
      <nav>
        <a href="#table">주기율표</a>
        <a href="#apps">원소의 성질</a>
        <button type="button" className="hd-add" onClick={onOpenAdmin} title="새 앱 등록하기">+ 새 앱 추가</button>
      </nav>
    </header>
  )
}

export default Header
