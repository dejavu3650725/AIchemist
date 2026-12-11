import React from 'react'

function Footer({ onOpenPolicy, onOpenAdmin, isAdmin }) {
  return (
    <footer className="ft">
      <div className="ft-in">
        <span className="ft-who"><span>&copy; 2026 서울고덕초등학교 금정민</span><span>정보관리책임자 금정민</span></span>
        <span className="ft-links">
          <button type="button" onClick={onOpenAdmin}>{isAdmin ? '새 앱 추가' : '관리'}</button>
          <button type="button" onClick={() => onOpenPolicy('terms')}>이용약관</button>
          <button type="button" className="bold" onClick={() => onOpenPolicy('privacy')}>개인정보처리방침</button>
        </span>
      </div>
    </footer>
  )
}

export default Footer
