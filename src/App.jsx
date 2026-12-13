import { useState, useEffect, useMemo, useRef } from 'react'
import { collection, getDocs, setDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'
import initialApps from './data/apps.json'
import Header from './components/Header'
import ElementPanel from './components/ElementPanel'
import { STAGE_MS } from './components/Stage'
import Intro from './components/Intro'
import ElementList from './components/ElementList'
import PeriodicTable from './components/PeriodicTable'
import { buildElements, layoutTable, localize } from './lib/elements'
import { STR, LangContext, firstLang, saveLang } from './i18n'
import AdminModal from './components/AdminModal'
import Footer from './components/Footer'
import PolicyModal from './components/PolicyModal'
import './App.css'

function App() {
  const [apps, setApps] = useState([])
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [activePolicy, setActivePolicy] = useState(null) // 'terms' | 'privacy' | null
  const [lang, setLang] = useState(firstLang)
  const L = STR[lang]
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const switchLang = () => { const next = lang === 'ko' ? 'en' : 'ko'; setLang(next); saveLang(next) }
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
  const elements = useMemo(() => buildElements(apps, liveSites).map((el) => localize(el, lang)), [apps, liveSites, lang])
  const table = useMemo(() => layoutTable(elements), [elements])

  // 고른 원소. 처음에는 가장 최근에 만든 원소를 펼쳐 둔다.
  const [pickedNo, setPickedNo] = useState(null)
  const reloadSeen = useRef(false)
  // 주소 끝의 기호(#Ds)로 들어오면 그 원소를 펼친다. 원소를 고르면 주소도 따라 바뀌어 그대로 공유할 수 있다.
  useEffect(() => {
    const fromHash = () => {
      const sym = decodeURIComponent(window.location.hash.slice(1)).toLowerCase()
      const hit = sym && elements.find((el) => el.sym.toLowerCase() === sym)
      if (hit) setPickedNo(hit.no)
    }
    // 새로 고침이면 전에 눌러 둔 원소(#Fw 등)가 주소에 남아 있어도 처음(가장 최근 원소)부터 상영한다.
    // 공유받은 링크로 처음 들어온 경우에는 그 원소를 펼친다.
    const nav = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null
    if (nav && nav.type === 'reload' && window.location.hash && !reloadSeen.current) {
      if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    } else fromHash()
    reloadSeen.current = true
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [elements])
  const newestNo = elements.length ? elements[elements.length - 1].no : null
  const selectedNo = elements.some((el) => el.no === pickedNo) ? pickedNo : newestNo
  const selected = table.placed.find((p) => p.el.no === selectedNo)
  const panelRef = useRef(null)
  // 만든 사람 칸이 화면에 들어오면 Au 카드가 한 번 뒤집혀 나온다.
  const makerRef = useRef(null)
  useEffect(() => {
    const node = makerRef.current
    if (!node) return undefined
    if (!('IntersectionObserver' in window)) { node.classList.add('is-in'); return undefined }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { node.classList.add('is-in'); io.disconnect() } })
    }, { rootMargin: '0px 0px -18% 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  // 원소를 바꿀 때 그림이 뚝 끊기지 않도록, 한가할 때 원소의 그림을 미리 받아 둔다.
  useEffect(() => {
    const load = () => elements.forEach((el) => { if (el.img) { const img = new Image(); img.src = el.img } })
    const id = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 2500)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [elements])
  // 상영: 스크린이 저절로 다음 원소로 넘어간다. 원소를 직접 고르면 멈추고, 스크린의 단추로 다시 튼다.
  const [playing, setPlaying] = useState(() => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  const order = elements.map((el) => el.no)
  useEffect(() => {
    if (!playing || introPhase !== 'done' || order.length < 2) return undefined
    const t = setTimeout(() => {
      if (document.hidden) return
      const i = order.indexOf(selectedNo)
      setPickedNo(order[(i + 1) % order.length])
    }, STAGE_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, introPhase, selectedNo, order.length])
  const pick = (no) => {
    setPlaying(false)
    setPickedNo(no)
    const el = elements.find((x) => x.no === no)
    if (el && window.history && window.history.replaceState) window.history.replaceState(null, '', `#${el.sym}`)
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
  const stripRef = useRef({ key: '', max: 0, beside: false })
  useEffect(() => {
    const h1 = titleRef.current
    if (!h1) return undefined
    const fit = () => {
      const box = h1.querySelector('.fit')
      h1.style.fontSize = '100px'
      const wide = box.getBoundingClientRect().width
      if (!wide) { h1.style.fontSize = ''; return }
      // 낮은 화면(노트북)에서는 제목이 높이를 너무 차지하지 않게 한다. 그만큼 아래 상영 스크린이 커진다.
      const low = window.innerWidth > 900 && window.innerHeight <= 820 ? window.innerHeight * 0.12 : 150
      h1.style.fontSize = `${Math.min((h1.clientWidth / wide) * 100 * 0.97, 150, low).toFixed(1)}px`
      // 주기율표 칸 크기: 제목 아래 남은 높이를 재서, 표가 한 화면에 들어오는 크기로 정한다.
      const hero = h1.closest('.hero')
      const lab = hero.querySelector('.lab')
      const heads = hero.querySelector('.pt-heads')
      if (lab && heads && window.innerWidth > 900) {
        const top = lab.getBoundingClientRect().top + window.scrollY
        // 주기가 늘면 그 줄 수로 나눈다. 칸이 84px 보다 작아지지는 않게 하고, 그 뒤로는 표가 화면 아래로 이어진다.
        const R = Math.max(3, table.rows)
        // 상영 스크린이 쓸 수 있는 높이: 표가 시작하는 곳부터 화면 아래까지
        hero.style.setProperty('--room', `${Math.round(window.innerHeight - top)}px`)
        const room = window.innerHeight - top - heads.offsetHeight - 12 - 42 - R * 18 - 12
        hero.style.setProperty('--tile', `${Math.max(84, Math.min(210, Math.floor(room / R)))}px`)
        // 스크린 아래 설명 띠(이름·설명·성질표)의 실제 높이를 재서, 그 띠까지 한 화면에 다 보이도록 스크린 높이를 정한다.
        // 같은 화면 크기에서는 지금까지 본 가장 높은 띠를 기준으로 삼아, 원소가 바뀌어도 스크린이 커졌다 작아졌다 하지 않는다.
        const card = hero.querySelector('.panel-card')
        const shot = hero.querySelector('.panel-img')
        if (card && shot) {
          const ready = !document.fonts || document.fonts.status === 'loaded'
          const key = `${window.innerWidth}x${window.innerHeight}:${lang}:${ready}`
          if (stripRef.current.key !== key) stripRef.current = { key, max: 0, beside: false }
          const st = stripRef.current
          // 띠의 높이는 스크린이 위에 있는 짜임에서 잰다. 한번 나란히 놓기로 한 화면 크기에서는 그대로 둔다 (원소마다 짜임이 바뀌면 안 된다).
          if (!st.beside) {
            hero.classList.remove('is-beside')
            st.max = Math.max(st.max, Math.ceil(card.offsetHeight - shot.offsetHeight))
            // 띠를 다 보여 주고 남는 높이가 너무 낮으면(가로가 세로의 세 배를 넘으면) 스크린과 설명을 나란히 놓는다.
            const left = window.innerHeight - top - 52 - st.max
            if (left < card.clientWidth / 3) st.beside = true
          }
          hero.classList.toggle('is-beside', st.beside)
          hero.style.setProperty('--strip', `${st.max}px`)
        }
      } else {
        hero.style.removeProperty('--tile')
        hero.style.removeProperty('--room')
        hero.style.removeProperty('--strip')
        hero.classList.remove('is-beside')
      }
    }
    fit()
    window.addEventListener('resize', fit)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, table.rows, selectedNo])

  return (
    <LangContext.Provider value={L}>
    <div className={`portal-container intro-${introPhase} lang-${lang}`}>
      <Intro placed={table.placed} elements={elements} selectedNo={selectedNo} onPhase={setIntroPhase} />
      <Header count={elements.length} onSwitchLang={switchLang} />

      <main id="top">
        <section className="hero" style={{ '--rows': Math.max(3, table.rows) }}>
          <h1 ref={titleRef}>
            <span className="fit">
              <span className="ln">
                {L.title1 && <span className="w" style={{ '--w': 0 }}>{L.title1}</span>}
                {!L.title1 && <em className="w wb" style={{ '--w': 0 }}><span className="spec">{L.titleBlock}</span></em>}
                {L.title2a && <span className="w" style={{ '--w': 1 }}>{` ${L.title2a}`}</span>}
              </span>{' '}
              <span className="ln">
                {L.title1 && <em className="w wb" style={{ '--w': 1 }}><span className="spec">{L.titleBlock}</span></em>}
                <span className="w" style={{ '--w': 2 }}>{L.title2b}</span>
              </span>
            </span>
          </h1>

          <div className="lab">
            <PeriodicTable elements={elements} selectedNo={selectedNo} onSelect={pick} bonded={selected && selected.el.bond ? selected.el.bond.with : []} />
            <div ref={panelRef} className="lab-side">
              <ElementPanel
                el={selected ? selected.el : null}
                period={selected ? selected.row + 1 : 0}
                isNewest={pickedNo === null}
                index={order.indexOf(selectedNo)}
                total={order.length}
                playing={playing && introPhase === 'done'}
                onToggle={() => setPlaying((v) => !v)}
                live={introPhase === 'done'}
                partners={selected && selected.el.bond ? elements.filter((x) => selected.el.bond.with.includes(x.sym)) : []}
                onSelect={pick}
                canManage={isAdmin}
                onEdit={openEditModal}
                onDelete={handleDeleteApp}
              />
            </div>
          </div>
        </section>

        <section id="apps" className="book">
          <div className="book-head">
            <h2>{L.props}</h2>
            <div className="eq">
              <p className="eq-line"><span>{L.eqFrom}</span><span className="eq-arrow"><i>AI</i></span><span>{L.eqTo}</span></p>
              <p className="eq-note">{L.eqNote}</p>
            </div>
          </div>
          <ElementList placed={table.placed} />
        </section>

        <section id="maker" className="maker" ref={makerRef}>
          <div className="maker-in">
            <div>
              <p className="maker-label">{L.makerLabel}</p>
              <p className="maker-name">
                <span className="au" aria-hidden="true"><span>79</span><b>Au</b><span>{L.gold}</span></span>
                {L.makerName}
              </p>
              <p className="maker-role">{L.makerRole[0]}<br />{L.makerRole[1]}</p>
              <p className="maker-note">{L.goldNote}</p>
            </div>
            <p className="maker-line">{L.makerLine[0]}<br />{L.makerLine[1]}</p>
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
    </LangContext.Provider>
  )
}

export default App
