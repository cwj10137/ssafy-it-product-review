<template>
  <div>
    <div class="chart-head">
      <h2 class="chart-title">출시 연도별 평균 성능 점수</h2>
      <p class="text-muted">선은 평균 성능 점수, 막대는 그해 표본 수예요. 표본이 적은 해는 평균이 흔들릴 수 있어요.</p>
    </div>
    <div class="well chart-well"><EChart :option="option" height="340px" /></div>
  </div>
</template>

<script setup>
// 시간 흐름에 따른 추이 (ECharts) — 연도별 평균 성능 점수(선)와 표본 수(막대)를 한 차트에 둔다.
import { computed } from 'vue'
import EChart from './EChart.vue'
import { COLOR_DATA, fmtNumber, fmtScore } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  years: { type: Array, default: () => [] }, // [{ year, count, avgPerf }]
})

const option = computed(() => ({
  grid: { left: 56, right: 56, top: 72, bottom: 40 },
  legend: { top: 0, left: 'center', itemWidth: 14, itemHeight: 8 },
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' },
    formatter: (ps) => {
      const y = props.years[ps[0].dataIndex]
      return `<b>${y.year}년</b><br/>평균 성능 ${fmtScore(y.avgPerf)}점<br/>표본 ${fmtNumber(y.count)}건`
    },
  },
  xAxis: { type: 'category', data: props.years.map((y) => `${y.year}`) },
  yAxis: [
    { type: 'value', name: '평균 성능 점수', scale: true, axisLabel: { formatter: (v) => v.toFixed(1) } },
    { type: 'value', name: '표본 수 (건)', splitLine: { show: false } },
  ],
  series: [
    {
      name: '표본 수',
      type: 'bar',
      yAxisIndex: 1,
      data: props.years.map((y) => y.count),
      itemStyle: { color: COLOR_DATA, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 36,
    },
    {
      name: '평균 성능 점수',
      type: 'line',
      data: props.years.map((y) => Number(y.avgPerf.toFixed(3))),
      lineStyle: { color: '#ececf0', width: 2 },
      itemStyle: { color: '#ececf0' },
      symbolSize: 7,
    },
  ],
}))
</script>

<style scoped>
.chart-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-4); }
.chart-title { font-size: var(--text-lg); }
/* 측정창(main.css 의 .well) 안 여백 */
.chart-well { padding: var(--space-3); }
</style>
