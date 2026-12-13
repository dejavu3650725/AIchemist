import { createContext, useContext } from 'react'

// 화면에 나오는 글. 한국어가 기본이고, 다른 나라 방문자를 위해 영어를 함께 둔다.
export const STR = {
  ko: {
    switchTo: 'EN', switchLabel: 'Switch to English',
    lab: '교사가 만든 웹앱 실험실', who: '서울고덕초등학교 금정민', count: '원소',
    title1: '수업을 바꾸는', titleBlock: '원소', title2a: '', title2b: '를 모읍니다',
    group: (n) => `${n}족`, period: (n) => `${n}주기`, eka: (sym) => `에카-${sym}`,
    tileLabel: (el, g, p) => `${el.no}번 ${el.name}, ${g}족 ${el.familyLabel}, ${p}주기`,
    keyNo: '원자 번호', keyNoHint: '만든 순서', keySym: '원소 기호', keyName: '이름',
    rule: '쓰임이 닮은 원소는 같은 족에 서고, 지나온 족으로 돌아가면 새 주기가 시작됩니다. 점선 칸은 다음 원소의 자리입니다. 멘델레예프가 아직 없는 원소를 ‘에카-’라 부르며 자리를 비워 둔 것처럼 이름을 붙였습니다.',
    newest: '가장 최근 원소', picked: '고른 원소', playing: '원소의 성질', play: '이어서 상영', pause: '상영 멈춤', open: '앱 열기', edit: '수정', remove: '삭제',
    confirmRemove: (name) => `"${name}"을(를) 목록에서 지울까요? 되돌릴 수 없습니다.`,
    shot: (name) => `${name} 사이트 대표 화면`, openLabel: (name) => `${name} 열기`, viewLabel: (name) => `${name} 보기`,
    sNo: '원자 번호', sGroup: '족', sPeriod: '주기', sMade: '합성', sShells: '전자 배치',
    groupValue: (g, f) => `${g}족 ${f}`, periodValue: (n) => `${n}주기`, spectrum: '스펙트럼', bonds: '결합',
    specLabel: (n) => `이 원소의 색 ${n}가지를 파장 순서로 놓은 빛띠`,
    atomLabel: (name, n, shells) => `${name}의 원자 모형. 전자 ${n}개, 껍질 ${shells}`,
    props: '원소의 성질', eqFrom: '교실의 불편', eqTo: '원소',
    eqNote: 'AI는 촉매입니다. 반응을 빠르게 할 뿐, 무엇을 만들지는 교실이 정합니다.',
    pain: '불편', so: '그래서', painNo: (n) => `불편 ${n}`, ask: ['교실에서 이런 불편,', '겪어 보셨나요?'],
    makerLabel: '원소를 합성한 사람', makerName: '금정민', gold: '금',
    goldNote: '금(Au)의 원자 번호는 79입니다. 만든 사람의 성이 금이라, 이 실험실의 주소에도 79가 붙어 있습니다.',
    makerChip: '금정민', makerChipLabel: '만든 사람 보기. 금, 원자 번호 79',
    makerRole: ['서울고덕초등학교 교사', '서울특별시교육청 교사 개발자'],
    makerLine: ['교실에서 겪은 불편에서 시작합니다.', '만든 것은 누구나 쓰도록 나눕니다.'],
    copy: '© 2026 서울고덕초등학교 금정민', officer: '정보관리책임자 금정민',
    admin: '관리', addApp: '새 앱 추가', terms: '이용약관', privacy: '개인정보처리방침',
  },
  en: {
    switchTo: '한국어', switchLabel: '한국어로 보기',
    lab: 'A teacher’s web-app lab', who: 'Keum Jeongmin, Seoul Godeok Elementary', count: 'Elements',
    title1: '', titleBlock: 'Elements', title2a: 'that change', title2b: 'the classroom',
    group: (n) => `Group ${n}`, period: (n) => `Period ${n}`, eka: (sym) => `eka-${sym}`,
    tileLabel: (el, g, p) => `Element ${el.no}, ${el.name}. Group ${g}, ${el.familyLabel}. Period ${p}`,
    keyNo: 'Atomic number', keyNoHint: 'order made', keySym: 'Symbol', keyName: 'Name',
    rule: 'Elements with similar uses stand in the same group, and going back to an earlier group starts a new period. Dashed cells are where the next element will go. They are named with “eka-”, as Mendeleev named elements that had not been found yet.',
    newest: 'Latest element', picked: 'Selected element', playing: 'Element properties', play: 'Play', pause: 'Pause', open: 'Open app', edit: 'Edit', remove: 'Delete',
    confirmRemove: (name) => `Remove "${name}" from the list? This cannot be undone.`,
    shot: (name) => `Main screen of ${name}`, openLabel: (name) => `Open ${name}`, viewLabel: (name) => `View ${name}`,
    sNo: 'Atomic no.', sGroup: 'Group', sPeriod: 'Period', sMade: 'Synthesized', sShells: 'Electrons',
    groupValue: (g, f) => `${g}, ${f}`, periodValue: (n) => `${n}`, spectrum: 'Spectrum', bonds: 'Bonds',
    specLabel: (n) => `This element’s ${n} colours as spectral lines, in order of wavelength`,
    atomLabel: (name, n, shells) => `Atom model of ${name}: ${n} electrons in shells ${shells}`,
    props: 'Properties', eqFrom: 'A classroom trouble', eqTo: 'an element',
    eqNote: 'AI is the catalyst. It speeds up the reaction; the classroom decides what gets made.',
    pain: 'Trouble', so: 'So', painNo: (n) => `Trouble ${n}`, ask: ['Ever had these troubles', 'in your classroom?'],
    makerLabel: 'Synthesized by', makerName: 'Keum Jeongmin', gold: 'Gold',
    goldNote: 'Gold (Au) is element 79. The maker’s family name, Keum (금), is the Korean word for gold, which is why this lab’s address ends in 79.',
    makerChip: 'Keum', makerChipLabel: 'About the maker. Gold, atomic number 79',
    makerRole: ['Teacher, Seoul Godeok Elementary School', 'Teacher-developer, Seoul Metropolitan Office of Education'],
    makerLine: ['It starts from a trouble in the classroom.', 'What gets made is shared for anyone to use.'],
    copy: '© 2026 Keum Jeongmin, Seoul Godeok Elementary School', officer: 'Privacy officer: Keum Jeongmin',
    admin: 'Admin', addApp: 'Add app', terms: 'Terms', privacy: 'Privacy policy',
  },
}

export const LangContext = createContext(STR.ko)
export const useL = () => useContext(LangContext)

// 처음 들어온 사람의 말: 전에 고른 것이 있으면 그것, 없으면 브라우저의 말.
export const firstLang = () => {
  try {
    const saved = localStorage.getItem('aichemist_lang')
    if (saved === 'ko' || saved === 'en') return saved
  } catch { /* 저장소를 못 쓰는 곳에서는 그냥 넘어간다 */ }
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'ko'
  return nav.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}
export const saveLang = (lang) => {
  try { localStorage.setItem('aichemist_lang', lang) } catch { /* 저장하지 못해도 화면은 바뀐다 */ }
}
