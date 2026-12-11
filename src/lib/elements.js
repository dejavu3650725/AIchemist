import { CORE_ELEMENTS, FAMILIES, LEGACY_FAMILY, HIDDEN_TITLES } from '../data/elements.js'

const hostOf = (url) => {
  try { return new URL(url).host.toLowerCase() } catch { return '' }
}

const isCore = (app) => {
  const host = hostOf(app.url)
  const title = (app.title || '').toLowerCase()
  return CORE_ELEMENTS.some((el) =>
    el.hosts.includes(host) || el.words.some((w) => title.includes(w)))
}

const isHidden = (app) => HIDDEN_TITLES.some((t) => (app.title || '').includes(t))

const createdAt = (app) => {
  const m = /^app-(\d+)$/.exec(app.appId || '')
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER
}

// 이름에서 기호 두 글자를 만든다: 영어면 "Ab", 한글이면 첫 글자.
export const autoSymbol = (title = '') => {
  const latin = title.replace(/[^A-Za-z]/g, '')
  if (latin.length >= 2) return latin[0].toUpperCase() + latin[1].toLowerCase()
  const first = title.trim()[0]
  return first || '?'
}

export const familyOf = (category) => {
  if (FAMILIES.some((f) => f.id === category)) return category
  return LEGACY_FAMILY[category] || '표현'
}

// 코드에 적힌 원소 + Firestore에 새로 등록된 앱을 하나의 번호 줄로 합친다.
export function buildElements(firestoreApps = [], liveSites = {}) {
  // 각 사이트가 지금 내걸고 있는 대표 그림이 있으면 그것을 쓰고, 없으면 저장해 둔 그림을 쓴다.
  const core = CORE_ELEMENTS.map((el) => {
    const live = liveSites[el.hosts[0]]
    return { ...el, img: (live && live.image) || el.img, imgLocal: el.img, tags: [], source: 'core' }
  })
  const extras = firestoreApps
    .filter((app) => app && app.title && !isCore(app) && !isHidden(app))
    .sort((a, b) => createdAt(a) - createdAt(b) || a.title.localeCompare(b.title))
    .map((app, i) => ({
      no: core.length + i + 1,
      sym: (app.symbol || '').trim() || autoSymbol(app.title),
      name: app.title,
      short: app.title,
      family: familyOf(app.category),
      desc: app.description || '',
      url: app.url,
      img: app.icon || '',
      imgLocal: '',
      bg: '#ffffff',
      fg: '#1c1c1c',
      symStyle: { color: '#FF7A59' },
      tags: app.tags || [],
      source: 'db',
      raw: app,
    }))
  return [...core, ...extras]
}

// 고른 말에 맞춰 원소의 이름과 문장을 바꾼다. 족의 자리(family)는 그대로 두고 보이는 이름만 바꾼다.
export function localize(el, lang) {
  const fam = FAMILIES.find((f) => f.id === el.family)
  const familyLabel = lang === 'en' && fam && fam.en ? fam.en.id : el.family
  if (lang !== 'en' || !el.en) return { ...el, familyLabel }
  return {
    ...el,
    familyLabel,
    name: el.en.name || el.name,
    short: el.en.short || el.short,
    pain: el.en.pain || el.pain,
    desc: el.en.desc || el.desc,
    bond: el.bond ? { ...el.bond, note: el.en.note || el.bond.note } : el.bond,
  }
}

// 주기율: 번호 순서대로 놓되, 지나온 족으로 돌아가면 새 주기(줄)가 시작된다.
export function layoutTable(elements) {
  let row = 0
  let last = -1
  const placed = elements.map((el) => {
    const col = FAMILIES.findIndex((f) => f.id === el.family)
    if (col <= last) row += 1
    last = col
    return { el, row, col }
  })
  return { placed, rows: elements.length ? row + 1 : 0, lastCol: last }
}
