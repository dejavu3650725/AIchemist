import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { CORE_ELEMENTS, FAMILIES } from './src/data/elements.js'
import { STR } from './src/i18n.jsx'

// 화면은 브라우저가 프로그램을 실행해서 그린다. 프로그램을 실행하지 않는 방문자(검색 수집기, AI의 웹 읽기 도구)는
// 빈 문서만 받게 되므로, 빌드할 때 원소 목록을 글로 풀어 문서 안에 미리 적어 둔다.
// 원소를 src/data/elements.js 에 더하면 이 글도 함께 늘어난다. 사람이 보는 화면은 그대로다(React가 이 글을 걷고 그린다).
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const SITE = 'https://aichemist-79.vercel.app/'

function staticText() {
  const ko = STR.ko
  const en = STR.en
  const fam = (id) => FAMILIES.find((f) => f.id === id)
  const item = (el) => {
    const f = fam(el.family)
    const g = FAMILIES.indexOf(f) + 1
    return `<article>
<h3>${el.no}. ${esc(el.sym)} — ${esc(el.name)}${el.en?.name && el.en.name !== el.name ? ` (${esc(el.en.name)})` : ''}</h3>
<p>${g}족 ${esc(el.family)}${f ? ` · ${esc(f.hint)}` : ''}${el.made ? ` · 합성 ${esc(el.made)}` : ''}</p>
<p>불편: ${esc(el.pain)}</p>
<p>그래서: ${esc(el.desc)}</p>
${el.en ? `<p lang="en">Trouble: ${esc(el.en.pain)} So: ${esc(el.en.desc)}</p>` : ''}
<p><a href="${esc(el.url)}">${esc(el.name)} 열기 · ${esc(el.url)}</a></p>
</article>`
  }
  return `<div id="static-text">
<h1>AIchemist · ${esc(ko.lab)}</h1>
<p>수업을 바꾸는 원소를 모읍니다. 교실에서 겪은 불편 하나를 웹앱 하나로 바꾸고, 그것을 주기율표의 원소 한 칸으로 놓습니다. 지금 원소는 ${CORE_ELEMENTS.length}개입니다.</p>
<p lang="en">AIchemist is ${esc(en.lab.replace(/^A /, 'a '))}: each web app starts from one classroom trouble and takes one cell of a periodic table. There are ${CORE_ELEMENTS.length} elements so far.</p>
<p>${esc(ko.eqFrom)} → AI → ${esc(ko.eqTo)}. ${esc(ko.eqNote)}</p>
<h2>${esc(ko.props)}</h2>
${CORE_ELEMENTS.map(item).join('\n')}
<h2>주기율표를 읽는 법</h2>
<p>${esc(ko.rule)}</p>
<p>족: ${FAMILIES.map((f, i) => `${i + 1}족 ${esc(f.id)}(${esc(f.hint)})`).join(', ')}.</p>
<h2>${esc(ko.makerLabel)}</h2>
<p>${esc(ko.makerName)} (${esc(en.makerName)}). ${ko.makerRole.map(esc).join(', ')}.</p>
<p>${esc(ko.goldNote)}</p>
<p lang="en">${esc(en.goldNote)}</p>
<p>${ko.makerLine.map(esc).join(' ')}</p>
<p>${esc(ko.copy)}</p>
</div>`
}

function jsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'AIchemist',
    url: SITE,
    inLanguage: ['ko', 'en'],
    description: '교실에서 필요해서 직접 만든 웹앱을 주기율표 한 칸씩 채워 갑니다.',
    author: { '@type': 'Person', name: '금정민', alternateName: 'Keum Jeongmin', jobTitle: '초등학교 교사' },
    hasPart: CORE_ELEMENTS.map((el) => ({
      '@type': 'WebApplication', name: el.name, alternateName: el.en?.name, url: el.url, description: el.desc,
      applicationCategory: 'EducationalApplication', position: el.no,
    })),
  }).replace(/</g, '\\u003c')
}

const prerenderText = () => ({
  name: 'aichemist-static-text',
  transformIndexHtml(html) {
    return html
      .replace('<div id="root"></div>', `<div id="root">${staticText()}</div>`)
      .replace('</head>', `  <style>#static-text{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}</style>\n    <script type="application/ld+json">${jsonLd()}</script>\n  </head>`)
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerenderText()],
})
