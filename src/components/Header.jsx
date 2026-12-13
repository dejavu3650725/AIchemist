import React from 'react'
import { useL } from '../i18n'

export const Bolt = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2L3 14h9l-2 8 11-14h-8l2-8z" fill="#FF5A2B" />
  </svg>
)

function Header({ count, onSwitchLang }) {
  const L = useL()
  return (
    <header className="hd">
      <a className="hd-logo" href="#top">
        <b><span className="logo-ai">AI</span>chemist</b>
      </a>
      <span className="hd-note">
        <span>{L.lab}</span>
        <a className="hd-au" href="#maker" aria-label={L.makerChipLabel}>
          <span className="au" aria-hidden="true"><span>79</span><b>Au</b></span>
          <em>{L.makerChip}</em>
        </a>
        <a href="#apps">{L.props} <i aria-hidden="true">↓</i></a>
        <span>{L.count} <b>{count}</b></span>
        <button type="button" className="hd-lang" onClick={onSwitchLang} aria-label={L.switchLabel}>{L.switchTo}</button>
      </span>
    </header>
  )
}

export default Header
