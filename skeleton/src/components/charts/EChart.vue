<template>
  <div ref="el" :style="{ width: '100%', height }"></div>
</template>

<script>
// ECharts 다크 테마 — 모든 ECharts 차트가 같은 글자색·축선·툴팁을 쓰도록 한 번만 등록한다.
// 값은 main.css 토큰과 같다 (--color-text-2, --color-line 등).
import * as echarts from 'echarts'

export const ECHART_THEME = 'pjt-dark'
const text2 = '#a6a6ae'
const muted = '#85858e'
const line = 'rgba(236, 236, 240, 0.08)'
const lineStrong = 'rgba(236, 236, 240, 0.16)'
const axis = {
  axisLine: { lineStyle: { color: lineStrong } },
  axisTick: { lineStyle: { color: lineStrong } },
  axisLabel: { color: text2 },
  splitLine: { lineStyle: { color: line } },
  nameTextStyle: { color: muted },
}
echarts.registerTheme(ECHART_THEME, {
  backgroundColor: 'transparent',
  textStyle: { color: text2, fontFamily: "'Asta Sans', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif" },
  color: ['#4a4a52', '#f0a63a', '#a6a6ae'],
  categoryAxis: axis,
  valueAxis: axis,
  logAxis: axis,
  legend: { textStyle: { color: text2 } },
  tooltip: {
    backgroundColor: '#222226',
    borderColor: lineStrong,
    textStyle: { color: '#ececf0' },
  },
})
</script>

<script setup>
// ECharts 공통 래퍼 — option 을 받아 차트를 그리고, option 이 바뀌면 다시 그린다.
// 사용: <EChart :option="option" height="360px" />
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '360px' },
})

const el = ref(null)
const chart = shallowRef(null)
let observer

onMounted(() => {
  chart.value = echarts.init(el.value, ECHART_THEME)
  chart.value.setOption(props.option)
  // 화면 크기가 바뀌면 차트 크기도 맞춘다
  observer = new ResizeObserver(() => chart.value?.resize())
  observer.observe(el.value)
})

watch(() => props.option, (option) => chart.value?.setOption(option, { notMerge: true }))

onBeforeUnmount(() => {
  observer?.disconnect()
  chart.value?.dispose()
})

// 부모 컴포넌트에서 ECharts 인스턴스에 접근할 수 있게 한다 (예: getDataURL)
defineExpose({ chart })
</script>
