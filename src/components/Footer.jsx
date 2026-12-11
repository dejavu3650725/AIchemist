import React from 'react'
import { useL } from '../i18n'

function Footer({ onOpenPolicy, onOpenAdmin, isAdmin }) {
  const L = useL()
  return (
    <footer className="ft">
      <div className="ft-in">
        <span className="ft-who"><span>{L.copy}</span><span>{L.officer}</span></span>
        <span className="ft-links">
          <button type="button" onClick={onOpenAdmin}>{isAdmin ? L.addApp : L.admin}</button>
          <button type="button" onClick={() => onOpenPolicy('terms')}>{L.terms}</button>
          <button type="button" className="bold" onClick={() => onOpenPolicy('privacy')}>{L.privacy}</button>
        </span>
      </div>
    </footer>
  )
}

export default Footer
