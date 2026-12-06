<template>
  <section>
    <header class="page-header">
      <h1 class="page-title">데이터 시각화 대시보드</h1>
      <p class="page-desc">분류, 출시 연도, 가격 범위를 고르면 아래 차트와 표본 수가 함께 바뀌어요.</p>
    </header>

    <form class="card filters" @submit.prevent @reset.prevent="resetFilters">
      <div class="form-row">
        <div class="field">
          <label class="label" for="f-category">분류</label>
          <select id="f-category" v-model="filters.category" class="select">
            <option value="">전체 분류</option>
            <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="f-year-from">출시 연도 (부터)</label>
          <select id="f-year-from" v-model.number="filters.yearFrom" class="select">
            <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}년</option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="f-year-to">출시 연도 (까지)</label>
          <select id="f-year-to" v-model.number="filters.yearTo" class="select">
            <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}년</option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="f-price-min">최저 가격 (원)</label>
          <input id="f-price-min" v-model="filters.priceMin" class="input" type="number" min="0" step="10000" placeholder="제한 없음" />
        </div>
        <div class="field">
          <label class="label" for="f-price-max">최고 가격 (원)</label>
          <input id="f-price-max" v-model="filters.priceMax" class="input" type="number" min="0" step="10000" placeholder="제한 없음" />
        </div>
        <div class="field">
          <button type="reset" class="btn btn-secondary" :disabled="isDefault">필터 초기화</button>
        </div>
      </div>
      <p v-if="rangeError" class="field-error">{{ rangeError }}</p>
      <p class="sample text-2" aria-live="polite">
        표본 <strong class="num">{{ fmtNumber(filtered.length) }}</strong>건
        <span class="text-muted">/ 전체 {{ fmtNumber(items.length) }}건</span>
      </p>
    </form>

    <div v-if="filtered.length === 0" class="empty">
      <p>조건에 맞는 제품이 없어요. 범위를 넓혀 보세요.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">필터 초기화</button>
    </div>

    <template v-else>
      <article class="card card-plain chart-card">
        <CategoryCompareChart :items="filtered" :categories="summary.categories" :highlight="highlight" />
      </article>
      <article class="card card-plain chart-card">
        <RelationChart :items="filtered" :categories="summary.categories" :highlight="highlight" />
      </article>
      <article class="card card-plain chart-card">
        <TrendChart :items="filtered" :years="summary.years" />
      </article>
    </template>
  </section>
</template>

<script setup>
import { computed, reactive } from 'vue'
import CategoryCompareChart from '@/components/charts/CategoryCompareChart.vue'
import RelationChart from '@/components/charts/RelationChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'
import { CATEGORIES, fmtNumber } from '@/utils/format'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })

// ---------------------------------------------------------------- 집계
// 항목 배열 → 분류별·연도별 요약. 필터 결과마다 한 번만 계산해 모든 차트가 같이 쓴다.
function summarize(list) {
  const byCat = new Map()
  const byYear = new Map()
  for (const it of list) {
    const c = byCat.get(it.category) ?? { count: 0, prices: [], ten: 0 }
    c.count += 1
    c.prices.push(it.price_krw)
    if (it.user_rating === 10) c.ten += 1
    byCat.set(it.category, c)

    const y = byYear.get(it.release_year) ?? { count: 0, perfSum: 0 }
    y.count += 1
    y.perfSum += it.performance_score
    byYear.set(it.release_year, y)
  }
  const order = [...CATEGORIES, ...[...byCat.keys()].filter((c) => !CATEGORIES.includes(c))]
  const categories = order
    .filter((category) => byCat.has(category))
    .map((category) => {
      const c = byCat.get(category)
      return { category, count: c.count, medianPrice: median(c.prices), tenRatio: c.ten / c.count }
    })
  const years = [...byYear]
    .sort((a, b) => a[0] - b[0])
    .map(([year, y]) => ({ year, count: y.count, avgPerf: y.perfSum / y.count }))
  return { categories, years }
}

function median(values) {
  const s = [...values].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

// 전체 보기 요약은 데이터가 들어올 때 한 번만 미리 집계한다
const fullSummary = computed(() => summarize(props.items))

// ---------------------------------------------------------------- 필터
const yearBounds = computed(() => {
  const ys = fullSummary.value.years.map((y) => y.year)
  return ys.length ? { min: ys[0], max: ys[ys.length - 1] } : { min: 2019, max: 2025 }
})
const yearOptions = computed(() => {
  const { min, max } = yearBounds.value
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
})
const categoryOptions = computed(() => fullSummary.value.categories.map((c) => c.category))

const filters = reactive({ category: '', yearFrom: 2019, yearTo: 2025, priceMin: '', priceMax: '' })

function resetFilters() {
  Object.assign(filters, {
    category: '',
    yearFrom: yearBounds.value.min,
    yearTo: yearBounds.value.max,
    priceMin: '',
    priceMax: '',
  })
}
resetFilters()

// 빈 칸은 제한 없음. 숫자가 아니면 제한 없음으로 본다
const toNum = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v))

const isDefault = computed(
  () =>
    !filters.category &&
    filters.yearFrom === yearBounds.value.min &&
    filters.yearTo === yearBounds.value.max &&
    toNum(filters.priceMin) == null &&
    toNum(filters.priceMax) == null,
)

const rangeError = computed(() => {
  if (filters.yearFrom > filters.yearTo) return '시작 연도가 끝 연도보다 늦어요.'
  const lo = toNum(filters.priceMin)
  const hi = toNum(filters.priceMax)
  if (lo != null && hi != null && lo > hi) return '최저 가격이 최고 가격보다 높아요.'
  return ''
})

const filtered = computed(() => {
  if (isDefault.value) return props.items
  const lo = toNum(filters.priceMin)
  const hi = toNum(filters.priceMax)
  return props.items.filter(
    (it) =>
      (!filters.category || it.category === filters.category) &&
      it.release_year >= filters.yearFrom &&
      it.release_year <= filters.yearTo &&
      (lo == null || it.price_krw >= lo) &&
      (hi == null || it.price_krw <= hi),
  )
})

// 필터 결과의 요약 (전체 보기면 미리 집계한 값을 그대로 쓴다)
const summary = computed(() => (isDefault.value ? fullSummary.value : summarize(filtered.value)))

// 강조할 분류 하나: 고른 분류, 없으면 가격 중앙값이 가장 높은 분류
const highlight = computed(() => {
  if (filters.category) return filters.category
  const top = [...summary.value.categories].sort((a, b) => b.medianPrice - a.medianPrice)[0]
  return top?.category ?? null
})
</script>

<style scoped>
.filters { margin-bottom: var(--space-8); }
.filters .field { min-width: 140px; flex: 1 1 140px; }
.sample { margin-top: var(--space-4); font-size: var(--text-sm); }
.sample strong { color: var(--color-text); font-weight: 600; }
.chart-card + .chart-card { margin-top: var(--space-6); }
</style>
