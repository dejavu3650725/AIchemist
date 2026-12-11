import React from 'react'

export const Bolt = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF5A2B" />
  </svg>
)

function Header({ count }) {
  return (
    <header className="hd">
      <a className="hd-logo" href="#top">
        <b><span className="logo-ai">AI</span>chemist</b>
      </a>
      <span className="hd-note">
        <span>교사가 만든 웹앱 실험실</span>
        <span>서울고덕초등학교 금정민</span>
        <span>원소 <b>{count}</b></span>
      </span>
    </header>
  )
}

export default Header
