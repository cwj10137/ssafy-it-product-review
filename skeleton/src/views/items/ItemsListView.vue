<template>
  <section>
    <header class="page-header">
      <h1 class="page-title">제품 목록</h1>
      <p class="page-desc">분류를 고르면 그 분류의 제품만 보여요. 제품을 누르면 상세 정보와 리뷰 쓰기로 이어져요.</p>
    </header>

    <!-- 분류 필터 (F1106) -->
    <div class="chips" role="group" aria-label="분류 필터">
      <button
        v-for="c in categoryOptions"
        :key="c.value"
        type="button"
        class="chip"
        :aria-pressed="category === c.value"
        @click="setQuery({ category: c.value })"
      >
        {{ c.label }}<span class="chip-count num">{{ fmtNumber(c.count) }}</span>
      </button>
    </div>

    <!-- 검색 (F1107, 선택)과 정렬 -->
    <div class="toolbar">
      <div class="field search">
        <label class="sr-only" for="item-search">제품명 검색</label>
        <input id="item-search" v-model="searchText" class="input" type="search" placeholder="제품명 검색" autocomplete="off" />
      </div>
      <div class="field sort">
        <label class="sr-only" for="item-sort">정렬</label>
        <select id="item-sort" class="select" :value="sort" @change="setQuery({ sort: $event.target.value })">
          <option v-for="s in SORTS" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </div>
    </div>

    <p class="result text-muted" aria-live="polite">
      <template v-if="filtered.length">
        {{ category || '전체' }} <span class="num">{{ fmtNumber(filtered.length) }}</span>개 중
        <span class="num">{{ fmtNumber(rangeStart) }}–{{ fmtNumber(rangeEnd) }}</span>번째
      </template>
    </p>

    <!-- 목록 (F1105): 한 페이지에 24개만 그린다 (NF1104) -->
    <ul v-if="pageItems.length" ref="listEl" class="item-grid">
      <li v-for="item in pageItems" :key="item.id">
        <ItemCard :item="item" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" />
      </li>
    </ul>
    <div v-else-if="items.length" class="empty">
      <p>{{ query ? `'${query}'에 맞는 제품이 ${category ? `${category} 분류에 ` : ''}없어요` : '이 분류에는 제품이 없어요' }}</p>
      <button type="button" class="btn btn-secondary btn-sm" @click="resetFilters">조건 지우기</button>
    </div>

    <!-- 페이지네이션 -->
    <nav v-if="pageCount > 1" class="pager" aria-label="페이지">
      <button type="button" class="btn btn-ghost btn-sm" :disabled="page === 1" @click="goPage(page - 1)">이전</button>
      <template v-for="p in pageNumbers" :key="p.key">
        <span v-if="p.gap" class="pager-gap" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          class="pager-num num"
          :aria-current="p.value === page ? 'page' : undefined"
          :aria-label="`${p.value}페이지`"
          @click="goPage(p.value)"
        >
          {{ p.value }}
        </button>
      </template>
      <button type="button" class="btn btn-ghost btn-sm" :disabled="page === pageCount" @click="goPage(page + 1)">다음</button>
    </nav>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import { CATEGORIES, fmtNumber } from '@/utils/format'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })

const route = useRoute()
const router = useRouter()

const PAGE_SIZE = 24
const SORTS = [
  { value: 'recent', label: '최신 출시순' },
  { value: 'price-asc', label: '가격 낮은순' },
  { value: 'price-desc', label: '가격 높은순' },
  { value: 'performance', label: '성능 높은순' },
  { value: 'rating', label: '평점 높은순' },
]
const COMPARE = {
  recent: (a, b) => b.release_year - a.release_year || a.id - b.id,
  'price-asc': (a, b) => a.price_krw - b.price_krw || a.id - b.id,
  'price-desc': (a, b) => b.price_krw - a.price_krw || a.id - b.id,
  performance: (a, b) => b.performance_score - a.performance_score || a.id - b.id,
  rating: (a, b) => b.user_rating - a.user_rating || a.id - b.id,
}

// ---------------------------------------------------------------- 주소의 쿼리를 상태로 쓴다
// ?category=노트북&q=갤럭시&sort=price-asc&page=2 — 새로고침하거나 상세에서 돌아와도 조건이 유지된다
const category = computed(() => (CATEGORIES.includes(route.query.category) ? route.query.category : ''))
const query = computed(() => String(route.query.q ?? '').trim())
const sort = computed(() => (COMPARE[route.query.sort] ? route.query.sort : 'recent'))
const page = computed(() => {
  const n = Number.parseInt(route.query.page, 10)
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), pageCount.value) : 1
})

// 조건이 바뀌면 첫 페이지로 돌아간다. 빈 값은 주소에서 뺀다.
function setQuery(patch, keepPage = false) {
  const next = { ...route.query, ...patch }
  if (!keepPage) delete next.page
  for (const key of Object.keys(next)) {
    if (next[key] === '' || next[key] == null || (key === 'sort' && next[key] === 'recent')) delete next[key]
  }
  router.replace({ query: next })
}

function resetFilters() {
  searchText.value = ''
  router.replace({ query: {} })
}

// 검색어는 입력을 잠깐 멈췄을 때 반영한다
const searchText = ref(query.value)
let searchTimer
watch(searchText, (v) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => setQuery({ q: v.trim() }), 200)
})
watch(query, (v) => {
  if (v !== searchText.value.trim()) searchText.value = v
})

// ---------------------------------------------------------------- 필터·정렬·페이지
const countByCategory = computed(() => {
  const map = new Map()
  for (const it of props.items) map.set(it.category, (map.get(it.category) ?? 0) + 1)
  return map
})

const categoryOptions = computed(() => [
  { value: '', label: '전체', count: props.items.length },
  ...CATEGORIES.map((c) => ({ value: c, label: c, count: countByCategory.value.get(c) ?? 0 })),
])

const filtered = computed(() => {
  const q = query.value.toLowerCase()
  const list = props.items.filter(
    (it) => (!category.value || it.category === category.value) && (!q || it.product_name.toLowerCase().includes(q)),
  )
  return list.sort(COMPARE[sort.value])
})

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const rangeStart = computed(() => (page.value - 1) * PAGE_SIZE + 1)
const rangeEnd = computed(() => Math.min(page.value * PAGE_SIZE, filtered.value.length))
const pageItems = computed(() => filtered.value.slice(rangeStart.value - 1, rangeEnd.value))

// 1 … 4 5 6 … 417 처럼 앞뒤와 현재 페이지 주변만 보여 준다
const pageNumbers = computed(() => {
  const total = pageCount.value
  const cur = page.value
  const wanted = new Set([1, total, cur - 1, cur, cur + 1].filter((p) => p >= 1 && p <= total))
  if (cur <= 3) [2, 3, 4].forEach((p) => p <= total && wanted.add(p))
  if (cur >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => p >= 1 && wanted.add(p))
  const sorted = [...wanted].sort((a, b) => a - b)
  const out = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push({ key: `gap-${p}`, gap: true })
    out.push({ key: p, value: p })
  })
  return out
})

const listEl = ref(null)
async function goPage(p) {
  setQuery({ page: p === 1 ? '' : String(p) }, true)
  await nextTick()
  const top = (listEl.value?.getBoundingClientRect().top ?? 0) + window.scrollY - 120
  if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' })
}
</script>

<style scoped>
/* ---------------------------------------------------------------- 분류 칩 */
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: 36px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--text-sm);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms var(--ease), border-color 150ms var(--ease), color 150ms var(--ease);
}
.chip:hover { border-color: var(--color-line-strong); color: var(--color-text); }
.chip[aria-pressed='true'] {
  background: var(--color-raised);
  border-color: var(--color-line-strong);
  color: var(--color-text);
  box-shadow: var(--highlight);
}
.chip-count { color: var(--color-text-muted); font-size: var(--text-xs); }
.chip[aria-pressed='true'] .chip-count { color: var(--color-accent); }

/* ---------------------------------------------------------------- 검색·정렬 */
.toolbar {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-5);
}
.toolbar .field { margin-bottom: 0; }
.search { flex: 1; max-width: 420px; }
.sort { width: 160px; margin-left: auto; }

.result { margin: var(--space-6) 0 var(--space-3); min-height: 20px; }

/* ---------------------------------------------------------------- 목록 */
.item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* ---------------------------------------------------------------- 페이지 */
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-top: var(--space-10);
}
.pager-num {
  min-width: 36px;
  height: 36px;
  padding: 0 var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: background-color 150ms var(--ease), color 150ms var(--ease);
}
.pager-num:hover { background: var(--color-raised); color: var(--color-text); }
.pager-num[aria-current='page'] {
  background: var(--color-raised);
  border-color: var(--color-line-strong);
  color: var(--color-text);
  box-shadow: var(--highlight);
}
.pager-gap { width: 24px; text-align: center; color: var(--color-text-muted); }

@media (max-width: 640px) {
  /* 좁은 화면에서는 칩을 한 줄로 두고 옆으로 넘겨 본다 */
  .chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin: 0 calc(var(--space-4) * -1);
    padding: 0 var(--space-4) var(--space-1);
    scrollbar-width: none;
  }
  .chips::-webkit-scrollbar { display: none; }
  .toolbar { flex-direction: column; }
  .search { max-width: none; }
  .sort { width: 100%; margin-left: 0; }
  .item-grid { grid-template-columns: 1fr; }
}
</style>
