<template>
  <div class="compare">
    <div class="compare-head">
      <h2 class="chart-title">분류별 비교</h2>
      <p class="text-muted">막대 하나가 분류 하나예요. {{ highlight ? `${highlight}만 강조했어요.` : '' }}</p>
    </div>
    <div class="compare-grid">
      <figure>
        <figcaption class="label">제품 수 <span class="text-muted">(단위: 건)</span></figcaption>
        <div class="well chart-well"><div class="canvas" :style="{ height }"><Bar :data="countData" :options="countOptions" /></div></div>
      </figure>
      <figure>
        <figcaption class="label">가격 중앙값 <span class="text-muted">(단위: 원, 축은 만 원)</span></figcaption>
        <div class="well chart-well"><div class="canvas" :style="{ height }"><Bar :data="priceData" :options="priceOptions" /></div></div>
      </figure>
    </div>
  </div>
</template>

<script setup>
// 분류별 비교 (Chart.js) — 분류별 제품 수와 가격 중앙값을 가로 막대로 나란히 비교한다.
// 분류 이름이 길고 16개나 되므로 세로 막대보다 가로 막대가 읽기 쉽다.
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { horizontalBarOptions } from './chartjs'
import { categoryColors, fmtNumber } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  // InsightsView 가 한 번 집계해 넘기는 분류별 요약: [{ category, count, medianPrice, tenRatio }]
  categories: { type: Array, default: () => [] },
  // 강조할 분류 하나 (호박색). 없으면 모두 중립색
  highlight: { type: String, default: null },
})

const height = computed(() => `${Math.max(160, props.categories.length * 26 + 40)}px`)

function barData(key, label) {
  const rows = props.categories
  return {
    labels: rows.map((r) => r.category),
    datasets: [
      {
        label,
        data: rows.map((r) => r[key]),
        backgroundColor: categoryColors(rows.map((r) => r.category), props.highlight),
        borderRadius: 3,
        barThickness: 14,
      },
    ],
  }
}

const countData = computed(() => barData('count', '제품 수'))
const priceData = computed(() => barData('medianPrice', '가격 중앙값'))

const countOptions = horizontalBarOptions({ unit: '건' })
const priceOptions = horizontalBarOptions({
  unit: '원',
  tick: (v) => `${fmtNumber(Math.round(v / 10000))}만`,
})
</script>

<style scoped>
.compare-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-5); }
.chart-title { font-size: var(--text-lg); }
.compare-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: var(--space-8); }
figure { margin: 0; }
figcaption { margin-bottom: var(--space-3); }
.canvas { position: relative; }
/* 측정창(main.css 의 .well) 안 여백: 차트 라이브러리가 축 글자 자리를 따로 잡으므로 네 변을 같게 둔다 */
.chart-well { padding: var(--space-3); }
</style>
