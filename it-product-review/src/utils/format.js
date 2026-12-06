// 여러 화면과 차트에서 함께 쓰는 포맷 (분류별 색상 등 공통 설정도 여기에 둔다)

const nf = new Intl.NumberFormat('ko-KR')
const nf1 = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

export const fmtNumber = (n) => (n == null || Number.isNaN(n) ? '-' : nf.format(n))
export const fmtDate = (iso) => new Date(iso).toLocaleString('ko-KR')
export const fmtDay = (iso) => new Date(iso).toLocaleDateString('ko-KR')

// 단위를 붙인 표시
export const fmtPrice = (won) => (won == null ? '-' : `${nf.format(won)}원`)
export const fmtCount = (n) => `${fmtNumber(n)}건`
export const fmtYear = (y) => (y == null ? '-' : `${y}년`)
export const fmtScore = (s) => (s == null || Number.isNaN(s) ? '-' : nf1.format(s)) // 성능 점수·평점 (0~10)
export const fmtPercent = (ratio, digits = 1) =>
  ratio == null || Number.isNaN(ratio) ? '-' : `${(ratio * 100).toFixed(digits)}%`

// 원본 category 16개 (건수 많은 순). 필터 선택지와 차트 축 순서로 쓴다.
export const CATEGORIES = [
  '스마트폰', '태블릿', '스마트홈', '가전제품', '카메라', '스토리지', '네트워크', '드론',
  '웨어러블', 'PC 주변기기', 'PC 부품', '콘솔', '액세서리', '오디오', '노트북', '개발보드',
]

// 분류 색상 (다크 테마, 페이지 바탕 #121214)
// 16개 분류를 모두 다른 색으로 칠하지 않는다. 강조할 분류 하나만 호박색, 나머지는 중립 회색.
// main.css 의 --color-accent, --color-data 와 같은 값이다. 차트(작업 5)도 이 규칙을 따른다.
export const COLOR_ACCENT = '#f0a63a'
export const COLOR_DATA = '#4a4a52'

// category 가 highlight 와 같으면 강조색, 아니면 중립색. highlight 가 없으면 모두 중립색.
export const categoryColor = (category, highlight = null) =>
  highlight != null && category === highlight ? COLOR_ACCENT : COLOR_DATA

// 여러 분류의 색을 한 번에 (차트 dataset 의 backgroundColor 배열 등)
export const categoryColors = (categories, highlight = null) =>
  categories.map((c) => categoryColor(c, highlight))
