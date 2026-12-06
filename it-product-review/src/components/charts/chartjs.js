// Chart.js 공통 설정 — 모든 차트 종류를 등록하고, 다크 테마 기본값을 한 곳에서 정한다.
// 차트 컴포넌트에서 이 파일을 import 한 뒤 vue-chartjs 의 <Bar>, <Line>, <Pie> 등을 쓴다.
import { Chart, registerables } from 'chart.js'
import { fmtNumber } from '@/utils/format'

Chart.register(...registerables)

// main.css 토큰과 같은 값 (캔버스는 CSS 변수를 읽지 못하므로 값으로 둔다)
export const THEME = {
  text: '#ececf0', // --color-text
  text2: '#a6a6ae', // --color-text-2
  muted: '#85858e', // --color-text-muted
  line: 'rgba(236, 236, 240, 0.08)', // --color-line
  lineStrong: 'rgba(236, 236, 240, 0.16)', // --color-line-strong
  surface: '#18181b', // --color-surface
  raised: '#222226', // --color-raised
  font: "'Asta Sans', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif",
}

Chart.defaults.font.family = THEME.font
Chart.defaults.color = THEME.text2
Chart.defaults.borderColor = THEME.line
Chart.defaults.maintainAspectRatio = false
Chart.defaults.plugins.legend.display = false
Object.assign(Chart.defaults.plugins.tooltip, {
  backgroundColor: THEME.raised,
  borderColor: THEME.lineStrong,
  borderWidth: 1,
  titleColor: THEME.text,
  bodyColor: THEME.text2,
  padding: 10,
  displayColors: false,
})

// 가로 막대 차트 공통 옵션. unit 은 값 뒤에 붙는 단위('건', '원'), tick 은 축 눈금 표시 함수
export function horizontalBarOptions({ unit, tick = fmtNumber, axisTitle }) {
  return {
    indexAxis: 'y',
    animation: { duration: 300 },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: THEME.line },
        border: { display: false },
        ticks: { callback: (v) => tick(v) },
        title: { display: !!axisTitle, text: axisTitle, color: THEME.muted },
      },
      y: { grid: { display: false }, border: { color: THEME.lineStrong }, ticks: { color: THEME.text2 } },
    },
    plugins: {
      tooltip: { callbacks: { label: (ctx) => `${fmtNumber(ctx.parsed.x)}${unit}` } },
    },
  }
}
