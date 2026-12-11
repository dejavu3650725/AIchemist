import React from 'react'

export const Bolt = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF7A59" stroke="#1c1c1c" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

function Header({ searchQuery, setSearchQuery, onOpenAdmin }) {
  return (
    <header className="hd">
      <a className="hd-logo" href="#top">
        <Bolt />
        <span>AIchemist</span>
      </a>

      <label className="hd-search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1c1c1c" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" />
        </svg>
        <span className="sr-only">앱 찾기</span>
        <input
          type="search"
          placeholder="앱 이름이나 낱말로 찾기"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </label>

      <button type="button" className="hd-add" onClick={onOpenAdmin} title="새 앱 등록하기">
        + 새 앱 추가
      </button>
    </header>
  )
}

export default Header
