import { useState, useEffect, useMemo, useRef } from 'react'
import { collection, getDocs, setDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'
import initialApps from './data/apps.json'
import Header from './components/Header'
import ElementPanel from './components/ElementPanel'
import Intro from './components/Intro'
import ElementList from './components/ElementList'
import PeriodicTable from './components/PeriodicTable'
import { buildElements, layoutTable } from './lib/elements'
import AdminModal from './components/AdminModal'
import Footer from './components/Footer'
import PolicyModal from './components/PolicyModal'
import './App.css'

function App() {
  const [apps, setApps] = useState([])
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [activePolicy, setActivePolicy] = useState(null) // 'terms' | 'privacy' | null
  const [introPhase, setIntroPhase] = useState('wall') // 여는 장면: wall → fly → done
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
  const table = useMemo(() => layoutTable(elements), [elements])

  // 고른 원소. 처음에는 가장 최근에 만든 원소를 펼쳐 둔다.
  const [pickedNo, setPickedNo] = useState(null)
  const newestNo = elements.length ? elements[elements.length - 1].no : null
  const selectedNo = elements.some((el) => el.no === pickedNo) ? pickedNo : newestNo
  const selected = table.placed.find((p) => p.el.no === selectedNo)
  const panelRef = useRef(null)
  const pick = (no) => {
    setPickedNo(no)
    // 좁은 화면에서는 성질 칸이 표 아래에 있으므로 그리로 내려간다.
    const node = panelRef.current
    if (node && window.innerWidth <= 900) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      node.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    }
  }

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
      const box = h1.querySelector('.fit')
      h1.style.fontSize = '100px'
      const wide = box.getBoundingClientRect().width
      if (!wide) { h1.style.fontSize = ''; return }
      h1.style.fontSize = `${Math.min((h1.clientWidth / wide) * 100 * 0.97, 150).toFixed(1)}px`
    }
    fit()
    window.addEventListener('resize', fit)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div className={`portal-container intro-${introPhase}`}>
      <Intro elements={elements} onPhase={setIntroPhase} />
      <Header count={elements.length} />

      <main id="top">
        <section className="hero">
          <h1 ref={titleRef} className="up" style={{ animationDelay: '.08s' }}>
            <span className="fit">
              <span className="ln">수업을 바꾸는</span>{' '}
              <span className="ln"><em><span className="spec">원소</span></em>를 모읍니다</span>
            </span>
          </h1>

          <div className="lab">
            <PeriodicTable elements={elements} selectedNo={selectedNo} onSelect={pick} bonded={selected && selected.el.bond ? selected.el.bond.with : []} />
            <div ref={panelRef} className="lab-side">
              <ElementPanel
                el={selected ? selected.el : null}
                period={selected ? selected.row + 1 : 0}
                isNewest={pickedNo === null}
                partners={selected && selected.el.bond ? elements.filter((x) => selected.el.bond.with.includes(x.sym)) : []}
                onSelect={setPickedNo}
                canManage={isAdmin}
                onEdit={openEditModal}
                onDelete={handleDeleteApp}
              />
            </div>
          </div>
        </section>

        <section id="apps" className="book">
          <div className="book-head">
            <h2>원소의 성질</h2>
            <div className="eq">
              <p className="eq-line"><span>교실의 불편</span><span className="eq-arrow"><i>AI</i></span><span>원소</span></p>
              <p className="eq-note">AI는 촉매입니다. 반응을 빠르게 할 뿐, 무엇을 만들지는 교실이 정합니다.</p>
            </div>
          </div>
          <ElementList placed={table.placed} />
        </section>

        <section className="maker">
          <div className="maker-in">
            <div>
              <p className="maker-label">원소를 합성한 사람</p>
              <p className="maker-name">
                <span className="au" aria-hidden="true"><span>79</span><b>Au</b><span>금</span></span>
                금정민
              </p>
              <p className="maker-role">서울고덕초등학교 교사<br />서울특별시교육청 교사 개발자</p>
            </div>
            <p className="maker-line">교실에서 겪은 불편에서 시작합니다.<br />만든 것은 누구나 쓰도록 나눕니다.</p>
          </div>
        </section>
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
