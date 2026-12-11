import React from 'react'

export const Bolt = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF7A59" stroke="#1c1c1c" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

function Header({ count }) {
  return (
    <header className="hd">
      <a className="hd-logo" href="#top">
        <Bolt />
        <b>AIchemist</b>
      </a>
      <span className="hd-note">서울고덕초등학교 금정민 · 원소 <b className="num">{count}</b></span>
    </header>
  )
}

export default Header
