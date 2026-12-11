import React, { useEffect, useState } from 'react'

// 들어오자마자 한 번: 먹색 화면에 번개가 내리치고, 그 자리로 화면이 열린다.
function Intro() {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setGone(true), 1300)
    return () => clearTimeout(t)
  }, [])
  if (gone) return null
  return (
    <div className="intro" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <path className="intro-glow" d="M70 -4 L45 47 L57 47 L31 104" pathLength="100" />
        <path className="intro-bolt" d="M70 -4 L45 47 L57 47 L31 104" pathLength="100" />
      </svg>
    </div>
  )
}

export default Intro
