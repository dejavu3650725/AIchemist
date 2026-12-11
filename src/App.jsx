import { useState, useEffect, useMemo } from 'react'
import { collection, getDocs, setDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'
import initialApps from './data/apps.json'
import Header from './components/Header'
import AppGrid from './components/AppGrid'
import PeriodicTable from './components/PeriodicTable'
import Intro from './components/Intro'
import Counter from './components/Counter'
import { FAMILIES } from './data/elements'
import { buildElements } from './lib/elements'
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
  const elements = useMemo(() => buildElements(apps), [apps])

  const query = searchQuery.trim().toLowerCase()
  const matches = (el) => {
    const inFamily = selectedCategory === '전체' || el.family === selectedCategory
    const inSearch = !query ||
      [el.name, el.desc, el.family, el.sym, ...(el.tags || [])].some((t) => (t || '').toLowerCase().includes(query))
    return inFamily && inSearch
  }
  const shownElements = elements.filter(matches)
  const showNext = selectedCategory === '전체' && !query && elements.length % 2 === 1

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

  return (
    <div className="portal-container">
      <Intro />
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAdmin={openAddModal}
      />

      <main>
        <section id="top" className="hero">
          <div className="hero-copy">
            <p className="hero-tag up" style={{ animationDelay: '.95s' }}>교사가 만든 웹앱 실험실</p>
            <h1>
              <span className="slam" style={{ animationDelay: '1.05s' }}>수업을 바꾸는</span>
              <span className="slam" style={{ animationDelay: '1.25s' }}><em>원소</em>를 모읍니다</span>
            </h1>
            <p className="hero-lead up" style={{ animationDelay: '1.5s' }}>
              교실에서 필요해서 직접 만든 웹앱을 한 칸씩 채워 갑니다. 칸을 누르면 바로 열립니다.
            </p>
            <div className="hero-cta up" style={{ animationDelay: '1.65s' }}>
              <a className="btn-main" href="#apps">원소 도감 보기</a>
              <span className="hero-count"><Counter total={elements.length} />개의 원소</span>
            </div>
          </div>
          <PeriodicTable elements={elements} isLit={matches} />
        </section>

        <section id="apps" className="book">
          <div className="book-head">
            <h2>원소 도감</h2>
            <p>번호는 만든 순서, 족은 쓰임입니다. 새 앱은 다음 번호를 받습니다.</p>
          </div>
          <div className="chips">
            {['전체', ...FAMILIES.map((f) => f.id)].map((label) => (
              <button
                key={label}
                type="button"
                className={`chip${selectedCategory === label ? ' is-on' : ''}`}
                aria-pressed={selectedCategory === label}
                onClick={() => setSelectedCategory(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <AppGrid
            elements={shownElements}
            nextNo={elements.length + 1}
            showNext={showNext}
            onEditApp={openEditModal}
            onDeleteApp={handleDeleteApp}
          />
        </section>

        <section className="maker">
          <div className="maker-in">
            <div>
              <p className="maker-label">만든 사람</p>
              <p className="maker-name">금정민</p>
              <p className="maker-role">서울고덕초등학교 교사 · 서울특별시교육청 교사 개발자</p>
            </div>
            <p className="maker-line">교실에서 겪은 불편에서 시작합니다.<br />만든 것은 누구나 쓰도록 나눕니다.</p>
          </div>
        </section>
      </main>

      {isAdminModalOpen && (
        <AdminModal 
          editingApp={editingApp}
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

      <Footer onOpenPolicy={(type) => setActivePolicy(type)} />
    </div>
  )
}

export default App
