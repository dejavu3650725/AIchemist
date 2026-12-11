import { useState, useEffect, useMemo, useRef } from 'react'
import { collection, getDocs, setDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'
import initialApps from './data/apps.json'
import Header from './components/Header'
import AppGrid from './components/AppGrid'
import PeriodicTable from './components/PeriodicTable'
import { FAMILIES } from './data/elements'
import { buildElements, layoutTable } from './lib/elements'
import AdminModal from './components/AdminModal'
import Footer from './components/Footer'
import PolicyModal from './components/PolicyModal'
import './App.css'

function App() {
  const [apps, setApps] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [activePolicy, setActivePolicy] = useState(null) // 'terms' | 'privacy' | null
  const [isAdmin, setIsAdmin] = useState(false) // 이번 방문에서 구글 로그인을 마쳤는지
  const [liveSites, setLiveSites] = useState({})

  // 각 사이트가 지금 내걸고 있는 대표 그림을 읽어 온다 (실패하면 저장해 둔 그림 그대로).
  useEffect(() => {
    let alive = true
    fetch('/api/site-meta')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (alive && data && data.sites) setLiveSites(data.sites) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  // Load apps from Firestore on mount
  useEffect(() => {
    const fetchApps = async () => {
      try {
        const appsCol = collection(db, 'apps')
        const appSnapshot = await getDocs(appsCol)
        
        if (appSnapshot.empty) {
          // 파이어베이스가 비어있으면 초기 데이터 밀어넣기 (Seeding)
          for (const app of initialApps) {
            await setDoc(doc(db, 'apps', app.appId), app)
          }
          setApps(initialApps)
        } else {
          // Firestore에서 불러오기
          const appList = appSnapshot.docs.map(docSnap => ({ 
            ...docSnap.data(), 
            appId: docSnap.id 
          }))
          setApps(appList)
        }
      } catch (err) {
        console.error("🔥 Firebase 로드 실패:", err)
        // 에러 시 로컬 스토리지로 폴백
        const savedApps = localStorage.getItem('aichemist_apps')
        if (savedApps) setApps(JSON.parse(savedApps))
        else setApps(initialApps)
      }
    }
    fetchApps()
  }, [])

  // 코드에 적힌 원소와 Firestore에 등록된 앱을 한 줄의 번호로 합친다
  const elements = useMemo(() => buildElements(apps, liveSites), [apps, liveSites])

  const query = searchQuery.trim().toLowerCase()
  const matches = (el) => {
    const inFamily = selectedCategory === '전체' || el.family === selectedCategory
    const inSearch = !query ||
      [el.name, el.desc, el.family, el.sym, ...(el.tags || [])].some((t) => (t || '').toLowerCase().includes(query))
    return inFamily && inSearch
  }
  const shownElements = elements.filter(matches)

  // Gemini 비서(Vercel 서버리스 함수) 호출용 뼈대 함수
  const askGemini = async (promptText) => {
    try {
      const res = await fetch('/api/gemini-aichemist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      return data.result
    } catch (err) {
      console.error('Gemini 호출 실패:', err)
      return null
    }
  }

  const handleAddApp = async (newApp) => {
    try {
      await setDoc(doc(db, 'apps', newApp.appId), newApp)
      setApps([...apps, newApp])
    } catch (err) {
      console.error("앱 등록 실패:", err)
    }
  }

  const handleEditApp = async (updatedApp) => {
    try {
      await setDoc(doc(db, 'apps', updatedApp.appId), updatedApp)
      setApps(apps.map(app => app.appId === updatedApp.appId ? updatedApp : app))
    } catch (err) {
      console.error("앱 수정 실패:", err)
    }
  }

  const openAddModal = () => {
    setEditingApp(null)
    setIsAdminModalOpen(true)
  }

  const openEditModal = (app) => {
    setEditingApp(app)
    setIsAdminModalOpen(true)
  }

  const handleDeleteApp = async (appId) => {
    try {
      await deleteDoc(doc(db, 'apps', appId))
      setApps(apps.filter(app => app.appId !== appId))
    } catch (err) {
      console.error("앱 삭제 실패:", err)
    }
  }

  // 큰 제목을 화면 폭에 딱 맞춘다 (글꼴이 달라져도 넘치거나 모자라지 않게).
  const titleRef = useRef(null)
  useEffect(() => {
    const h1 = titleRef.current
    if (!h1) return undefined
    const fit = () => {
      const hero = h1.parentElement
      const style = getComputedStyle(hero)
      const room = hero.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      h1.style.fontSize = '100px'
      let widest = 0
      h1.querySelectorAll('.ln > span').forEach((line) => { widest = Math.max(widest, line.getBoundingClientRect().width) })
      if (!widest) { h1.style.fontSize = ''; return }
      const byWidth = (room / widest) * 100 * 0.985
      const byHeight = window.innerWidth > 760 ? window.innerHeight * 0.27 : Infinity
      h1.style.fontSize = `${Math.min(byWidth, byHeight).toFixed(1)}px`
    }
    fit()
    window.addEventListener('resize', fit)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  // 구역 제목은 화면에 들어올 때 한 번 올라온다.
  useEffect(() => {
    const nodes = document.querySelectorAll('.rv')
    if (!('IntersectionObserver' in window)) { nodes.forEach((n) => n.classList.add('is-in')); return undefined }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target) }
      })
    }, { rootMargin: '0px 0px -10% 0px' })
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  const families = FAMILIES.length
  const periods = layoutTable(elements).rows

  return (
    <div className="portal-container">
      <Header />

      <main>
        <section id="top" className="hero">
          <div className="meta">
            <span>교사가 만든 웹앱 실험실</span>
            <span className="num">원소 {elements.length} · 족 {families} · 주기 {periods}</span>
            <span>서울고덕초등학교 금정민</span>
          </div>

          <h1 ref={titleRef}>
            <span className="ln" style={{ '--d': '.15s' }}><span>수업을 바꾸는</span></span>
            <span className="ln" style={{ '--d': '.3s' }}><span><span className="spec">원소</span>를 모읍니다</span></span>
          </h1>

          <div className="hrow">
            <p className="tag fd" style={{ '--d': '.75s' }}>교실에서 필요해서 직접 만든 웹앱을<br />주기율표 한 칸씩 채워 갑니다.</p>
            <p className="sub fd" style={{ '--d': '.9s' }}>
              칸을 누르면 그 앱이 바로 열립니다.
              <a href="#table">주기율표 보기 <i aria-hidden="true">↓</i></a>
            </p>
            <div className="strip fd" style={{ '--d': '1.05s' }}>
              {elements.slice(0, 12).map((el) => (
                <a
                  key={el.no}
                  href={el.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={el.name}
                  aria-label={`${el.name} 열기`}
                  style={{ background: el.bg, color: el.fg }}
                >
                  <b style={el.symStyle}>{el.sym}</b>
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="rest">
        <section id="table" className="sec">
          <div className="sec-head">
            <h2 className="rv"><span>주기율표</span></h2>
            <p className="rv fade">번호는 만든 순서입니다. 쓰임이 닮은 원소는 같은 족에 서고, 지나온 족으로 돌아가면 새 주기가 시작됩니다. 점선 칸은 다음 원소가 놓일 수 있는 자리입니다.</p>
          </div>
          <PeriodicTable elements={elements} isLit={matches} />
        </section>

        <section id="apps" className="sec">
          <div className="sec-head">
            <h2 className="rv"><span>원소의 성질</span></h2>
            <label className="find">
              <span className="sr-only">앱 찾기</span>
              <input
                type="search"
                placeholder="앱 이름이나 낱말로 찾기"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
          </div>
          <div className="tabs">
            {['전체', ...FAMILIES.map((f) => f.id)].map((label) => (
              <button
                key={label}
                type="button"
                className={`tab${selectedCategory === label ? ' is-on' : ''}`}
                aria-pressed={selectedCategory === label}
                onClick={() => setSelectedCategory(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <AppGrid
            elements={shownElements}
            canManage={isAdmin}
            onEditApp={openEditModal}
            onDeleteApp={handleDeleteApp}
          />
        </section>

        <section className="maker">
          <div className="meta">
            <span>만든 사람</span>
            <span>서울고덕초등학교 교사</span>
            <span>서울특별시교육청 교사 개발자</span>
          </div>
          <p className="maker-name rv"><span>금정민</span></p>
          <p className="maker-line rv fade">교실에서 겪은 불편에서 시작합니다.<br />만든 것은 누구나 쓰도록 나눕니다.</p>
        </section>
        </div>
      </main>

      {isAdminModalOpen && (
        <AdminModal 
          editingApp={editingApp}
          isAuthenticated={isAdmin}
          onAuthenticated={() => setIsAdmin(true)}
          onClose={() => setIsAdminModalOpen(false)} 
          onAdd={handleAddApp} 
          onEdit={handleEditApp}
        />
      )}

      {activePolicy && (
        <PolicyModal 
          type={activePolicy} 
          onClose={() => setActivePolicy(null)} 
        />
      )}

      <Footer onOpenPolicy={(type) => setActivePolicy(type)} onOpenAdmin={openAddModal} isAdmin={isAdmin} />
    </div>
  )
}

export default App
