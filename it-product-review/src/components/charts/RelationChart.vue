<template>
  <div>
    <div class="chart-head">
      <h2 class="chart-title">가격과 평점의 관계</h2>
      <p class="text-muted">
        점 하나가 제품 하나예요. 가격 축은 로그 눈금이에요.
        <template v-if="corr != null">상관계수 {{ corr.toFixed(2) }}</template>
      </p>
    </div>
    <div class="well chart-well"><EChart :option="option" height="400px" /></div>

    <h3 class="sub-title">분류별 평점 표본 수와 10.0 비율</h3>
    <p class="text-muted sub-desc">평균 평점을 비교하기 전에 만점이 얼마나 몰려 있는지 함께 봐요.</p>
    <div class="table-wrap">
      <table class="ten-table">
        <thead>
          <tr><th>분류</th><th class="num">표본 수</th><th class="num">10.0 비율</th><th aria-hidden="true"></th></tr>
        </thead>
        <tbody>
          <tr v-for="r in tenRows" :key="r.category" :class="{ hl: r.category === highlight }">
            <td>{{ r.category }}</td>
            <td class="num">{{ fmtCount(r.count) }}</td>
            <td class="num">{{ fmtPercent(r.tenRatio) }}</td>
            <td class="bar-cell"><span class="ratio-bar" :style="{ width: `${r.tenRatio * 100}%` }"></span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
// 지표 간 관계 (ECharts) — 가격(price_krw)과 사용자 평점(user_rating)의 산점도.
// 1만 개 점을 그리므로 large 모드로 렌더링한다. 강조 분류는 별도 시리즈로 위에 그린다.
import { computed } from 'vue'
import EChart from './EChart.vue'
import { COLOR_ACCENT, COLOR_DATA, fmtCount, fmtNumber, fmtPercent, fmtScore } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  categories: { type: Array, default: () => [] }, // [{ category, count, tenRatio, ... }]
  highlight: { type: String, default: null },
})

// 10.0 비율이 높은 분류부터
const tenRows = computed(() => [...props.categories].sort((a, b) => b.tenRatio - a.tenRatio || b.count - a.count))

// 피어슨 상관계수 (가격 원값 기준)
const corr = computed(() => {
  const n = props.items.length
  if (n < 3) return null
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0
  for (const it of props.items) {
    const x = it.price_krw, y = it.user_rating
    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y
  }
  const cov = sxy - (sx * sy) / n
  const vx = sxx - (sx * sx) / n
  const vy = syy - (sy * sy) / n
  return vx > 0 && vy > 0 ? cov / Math.sqrt(vx * vy) : null
})

// [가격, 평점, 제품명, 분류, 성능 점수]
const toPoint = (it) => [it.price_krw, it.user_rating, it.product_name, it.category, it.performance_score]

const option = computed(() => {
  const base = []
  const accent = []
  for (const it of props.items) (it.category === props.highlight ? accent : base).push(toPoint(it))
  const series = (name, data, color, z) => ({
    name,
    type: 'scatter',
    data,
    symbolSize: 5,
    large: true,
    largeThreshold: 2000,
    itemStyle: { color, opacity: 0.55 },
    z,
  })
  return {
    grid: { left: 56, right: 24, top: 40, bottom: 56 },
    tooltip: {
      trigger: 'item',
      formatter: ({ data }) =>
        `<b>${data[2]}</b><br/>${data[3]} · 성능 ${fmtScore(data[4])}<br/>가격 ${fmtNumber(data[0])}원 · 평점 ${fmtScore(data[1])}`,
    },
    xAxis: {
      type: 'log',
      name: '가격 (원, 로그 눈금)',
      nameLocation: 'middle',
      nameGap: 32,
      axisLabel: { formatter: (v) => (v >= 10000 ? `${fmtNumber(v / 10000)}만` : fmtNumber(v)) },
    },
    yAxis: { type: 'value', name: '사용자 평점', min: (v) => Math.floor(v.min), max: 10 },
    series: [
      series('제품', base, COLOR_DATA, 1),
      ...(accent.length ? [series(props.highlight, accent, COLOR_ACCENT, 2)] : []),
    ],
  }
})
</script>

<style scoped>
.chart-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-4); }
.chart-title { font-size: var(--text-lg); }
/* 측정창(main.css 의 .well) 안 여백 */
.chart-well { padding: var(--space-3); }
.sub-title { font-size: var(--text-md); margin-top: var(--space-8); }
.sub-desc { margin: var(--space-1) 0 var(--space-4); }
.table-wrap { overflow-x: auto; }
.ten-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
.ten-table th { text-align: left; font-weight: 500; color: var(--color-text-muted); padding: var(--space-2) var(--space-3); border-bottom: 1px solid var(--color-line-strong); }
.ten-table td { padding: var(--space-2) var(--space-3); border-bottom: 1px solid var(--color-line); color: var(--color-text-2); }
.ten-table .num { text-align: right; font-variant-numeric: tabular-nums; }
.ten-table tr.hl td { color: var(--color-text); }
.bar-cell { width: 30%; }
.ratio-bar { display: block; height: 6px; border-radius: 3px; background: var(--color-data); }
tr.hl .ratio-bar { background: var(--color-accent); }
</style>
