// 주기율표의 원소(앱) 목록.
// 번호는 만든 순서입니다. 새 앱을 코드로 추가할 때는 맨 아래에 다음 번호로 적습니다.
// 추가하는 순서와 각 칸의 뜻은 저장소 맨 위의 ADDING_ELEMENTS.md 에 있습니다.
// pain: 이 앱을 만들게 된 교실의 불편 한 줄. 여는 장면과 아래 설명에 쓰입니다.
// spectrum: 그 사이트를 대표하는 색. 파장 순서로 빛띠에 선으로 놓입니다.
// bond: 결합. 같은 뿌리에서 나왔거나 함께 쓰이는 원소의 기호와 한 줄 설명.
// en: 영어로 볼 때 쓰는 이름과 문장.
// hosts: 이 주소로 Firestore에 등록된 앱은 같은 원소로 보고 한 번만 보여 줍니다.
// img: 사이트의 대표 그림을 읽어 오지 못할 때 쓰는 저장본입니다. 평소에는 각 사이트의 대표 그림(og:image)을
//      api/site-meta.js가 읽어 와서 자동으로 바뀝니다. SEN SEL도 첫 화면(학생 이름이 없는 밤하늘) 그림을 대표 그림으로 내걸어 함께 따라옵니다.

const clip = (image) => ({
  backgroundImage: image,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
})

export const FAMILIES = [
  { id: '관계', hint: '마음을 잇다', en: { id: 'Relate', hint: 'Connect hearts' } },
  { id: '설계', hint: '수업을 짓다', en: { id: 'Design', hint: 'Build lessons' } },
  { id: '코딩', hint: '코드로 옮기다', en: { id: 'Code', hint: 'Words into code' } },
  { id: '표현', hint: '정보를 움직이다', en: { id: 'Express', hint: 'Info in motion' } },
]

// 예전 분류로 등록된 앱을 네 족으로 옮기는 표
export const LEGACY_FAMILY = {
  생활지도: '관계',
  커뮤니티: '관계',
  학습지도: '설계',
  '수업&평가': '설계',
  로봇: '코딩',
  에듀테크: '표현',
}

// 만든 사람이 아닌 앱은 목록에서 뺍니다 (Firestore에 남아 있어도 보이지 않음).
export const HIDDEN_TITLES = ['에듀베이지']

export const CORE_ELEMENTS = [
  {
    no: 1, sym: 'Ss', name: 'SEN SEL', short: 'SEN SEL', family: '관계', made: '2026.06',
    pain: '아이들 마음은 눈에 보이지 않는다',
    spectrum: ['#FFD43B', '#4F7DF3'],
    desc: '교실 속 보이지 않는 마음을 읽고, 관계망과 자리 배치를 도와요.',
    url: 'https://senselsnu.vercel.app/', img: '/elements/ss.jpg',
    bg: '#121a36', fg: '#ffffff', symStyle: { color: '#FFD43B' },
    en: { name: 'SEN SEL', short: 'SEN SEL', pain: 'You can’t see how the children feel.', desc: 'Reads the feelings you can’t see in a classroom, and helps with relationships and seating.' },
    hosts: ['senselsnu.vercel.app'], words: ['sen sel', '센셀'],
  },
  {
    no: 2, sym: 'Fw', name: '포워드 AI', short: '포워드 AI', family: '설계', made: '2026.07',
    pain: '평가 설계와 기록이 늘 따로 논다',
    spectrum: ['#E5432D', '#F2B705', '#2F6BE0'],
    bond: { with: ['Ds', 'Ud'], note: 'DISCUSS와 UDL+가 여기서 갈라져 나왔습니다.' },
    desc: '평가를 먼저 설계하고, 피드백과 성장 기록까지 한 번에 이어 가요.',
    url: 'https://backwardai.vercel.app/', img: '/elements/fw.jpg',
    bg: '#ffffff', fg: '#1c1c1c', symStyle: clip('linear-gradient(90deg, #E5432D 0 48%, #2F6BE0 48%)'),
    en: { name: 'Forward AI', short: 'Forward AI', pain: 'Assessment plans and records never line up.', desc: 'Design the assessment first, then carry it through feedback and growth records in one flow.', note: 'DISCUSS and UDL+ branched off from here.' },
    hosts: ['backwardai.vercel.app'], words: ['백워드', '포워드'],
  },
  {
    no: 3, sym: 'Pc', name: '피지컬 AI 코드 커넥트', short: '코드 커넥트', family: '코딩', made: '2026.07',
    pain: '코딩 수업이 진짜 교구로 이어지지 않는다',
    spectrum: ['#8ad000', '#35E0C2'],
    desc: '학생의 말 한 줄이 진짜 교구 블록이 되고, 한 블록씩 따라 조립해요.',
    url: 'https://physical-ai-code-connect.vercel.app/', img: '/elements/pc.jpg',
    bg: '#0b1220', fg: '#ffffff', symStyle: { color: '#8ad000' },
    en: { name: 'Physical AI Code Connect', short: 'Code Connect', pain: 'Coding lessons don’t reach the real kits.', desc: 'One sentence from a student becomes real kit blocks, assembled together one block at a time.' },
    hosts: ['physical-ai-code-connect.vercel.app'], words: ['피지컬', '코드 커넥트'],
  },
  {
    no: 4, sym: 'Ds', name: 'DISCUSS', short: 'DISCUSS', family: '관계', made: '2026.09',
    pain: '토론하면 말하는 아이만 말한다',
    spectrum: ['#FFB347', '#FF6FA3', '#9B8CFF'],
    bond: { with: ['Fw', 'Ud'], note: '포워드 AI에서 갈라져 나왔습니다.' },
    desc: 'QR 하나로 모두 들어와 생각을 붙이면 저절로 모여요. 자료 조사는 출처 점검과 채점까지 이어져요.',
    url: 'https://discuss-board.vercel.app/', img: '/elements/ds.jpg',
    bg: '#0F1115', fg: '#ffffff', symStyle: clip('linear-gradient(120deg, #FFB347, #FF6FA3 55%, #9B8CFF)'),
    en: { name: 'DISCUSS', short: 'DISCUSS', pain: 'In a discussion, the same few children talk.', desc: 'Everyone joins with one QR code, and posted ideas gather by themselves. Research boards go on to source checks and grading.', note: 'Branched off from Forward AI.' },
    hosts: ['discuss-board.vercel.app'], words: ['discuss', '디스커스'],
  },
  {
    no: 5, sym: 'Ud', name: 'UDL+', short: 'UDL+', family: '설계', made: '2026.09',
    pain: '활동지 하나로는 모두가 따라오지 못한다',
    spectrum: ['#9BE7FF', '#C9B6FF', '#FFD6A5'],
    bond: { with: ['Fw', 'Ds'], note: '포워드 AI에서 갈라져 나왔습니다.' },
    desc: '활동지를 올리고 유형을 고르면, 그 아이가 할 수 있는 자료로 바뀌어요.',
    url: 'https://udlplus.vercel.app/', img: '/elements/ud.jpg',
    bg: '#16164a', fg: '#ffffff', symStyle: clip('linear-gradient(120deg, #9BE7FF, #C9B6FF 55%, #FFD6A5)'),
    en: { name: 'UDL+', short: 'UDL+', pain: 'One worksheet doesn’t work for every child.', desc: 'Upload a worksheet and pick a learner type, and it becomes material that child can do.', note: 'Branched off from Forward AI.' },
    hosts: ['udlplus.vercel.app'], words: ['udl'],
  },
  {
    no: 6, sym: 'Ih', name: 'Infomotion 헬퍼', short: '헬퍼', family: '표현', made: '2026.11',
    pain: '영상을 만들고 싶은데 무엇부터 시킬지 모른다',
    spectrum: ['#FF4A1C'],
    bond: { with: ['Im'], note: 'Infomotion 연수를 함께 이룹니다.' },
    desc: '자료를 넣으면 영상을 만드는 프롬프트가 나와요. 고르고, 적고, 복사해서 붙여요.',
    url: 'https://informotion-helper.vercel.app/', img: '/elements/ih.jpg',
    bg: '#F2EFE8', fg: '#1c1c1c', symStyle: clip('linear-gradient(90deg, #17171C 0 36%, #FF4A1C 36%)'),
    en: { name: 'Infomotion Helper', short: 'Helper', pain: 'I want to make a video but don’t know what to ask for.', desc: 'Put in your material and get a prompt that makes the video. Choose, write, copy, paste.', note: 'Together they make up the Infomotion course.' },
    hosts: ['informotion-helper.vercel.app'], words: ['헬퍼', '연수도우미'],
  },
  {
    no: 7, sym: 'Im', name: 'Infomotion 상영관', short: '상영관', family: '표현', made: '2026.12',
    pain: '안내문은 아무도 끝까지 읽지 않는다',
    spectrum: ['#FFD23F', '#FF4A1C', '#1FA38A'],
    bond: { with: ['Ih'], note: 'Infomotion 연수를 함께 이룹니다.' },
    desc: '읽히지 않는 안내문을 한눈에 이해되는 영상으로 바꿔요.',
    url: 'https://infomotion-sendev.vercel.app/', img: '/elements/im.jpg',
    bg: '#FFD23F', fg: '#1c1c1c', symStyle: { color: '#1c1c1c' },
    en: { name: 'Infomotion Theater', short: 'Theater', pain: 'Nobody reads a notice to the end.', desc: 'Turns notices nobody reads into videos you understand at a glance.', note: 'Together they make up the Infomotion course.' },
    hosts: ['infomotion-sendev.vercel.app'], words: ['infomotion', '인포모션', '상영관'],
  },
]
