import React, { useEffect, useState } from 'react'
import { dropDelay } from './PeriodicTable'

// 원소가 하나 놓일 때마다 숫자가 하나씩 오른다.
function Counter({ total }) {
  const [shown, setShown] = useState(0)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) { setDone(true); return undefined }
    const timers = []
    for (let no = 1; no <= total; no++) {
      timers.push(setTimeout(() => setShown((v) => Math.max(v, no)), (dropDelay(no) + 0.42) * 1000))
    }
    timers.push(setTimeout(() => setDone(true), (dropDelay(total) + 0.6) * 1000))
    return () => timers.forEach(clearTimeout)
    // 처음 한 번만 센다. 나중에 원소가 늘면 바로 전체 수를 보여 준다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const value = done ? total : shown
  return <b key={value} className="count-tick">{value}</b>
}

export default Counter
