// 일곱 사이트의 대표 그림(og:image)을 읽어 온다.
// 각 사이트가 자기 대표 그림을 바꾸면 AIchemist에도 자동으로 반영된다.
// 정해진 주소만 읽는다 (바깥에서 주소를 넘겨받지 않는다).
const SITES = [
  'https://senselsnu.vercel.app/',
  'https://backwardai.vercel.app/',
  'https://physical-ai-code-connect.vercel.app/',
  'https://discuss-board.vercel.app/',
  'https://udlplus.vercel.app/',
  'https://informotion-helper.vercel.app/',
  'https://infomotion-sendev.vercel.app/',
]

export function readMeta(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) || []
  for (const tag of tags) {
    const name = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)
    if (!name || name[1].toLowerCase() !== key) continue
    const content = /content\s*=\s*"([^"]*)"/i.exec(tag) || /content\s*=\s*'([^']*)'/i.exec(tag)
    if (content && content[1].trim()) return content[1].trim().replace(/&amp;/g, '&')
  }
  return ''
}

async function readSite(url) {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 4000)
  try {
    const res = await fetch(url, { signal: stop.signal, headers: { 'user-agent': 'AIchemist-portal' } })
    if (!res.ok) return null
    const html = (await res.text()).slice(0, 200000)
    const image = readMeta(html, 'og:image')
    if (!image) return null
    const full = new URL(image, url)
    if (full.protocol !== 'https:') return null
    return { image: full.href }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method Not Allowed' })
  const found = await Promise.all(SITES.map(readSite))
  const sites = {}
  SITES.forEach((url, i) => { if (found[i]) sites[new URL(url).host] = found[i] })
  // 30분 동안은 저장해 둔 답을 쓰고, 그 뒤에는 뒤에서 새로 읽는다.
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400')
  return res.status(200).json({ sites })
}
