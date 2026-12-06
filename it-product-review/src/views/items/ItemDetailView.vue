<template>
  <section>
    <RouterLink :to="backTo" class="back link text-muted">제품 목록</RouterLink>

    <div v-if="!item" class="empty missing">
      <p>주소의 번호({{ route.params.itemId }})에 해당하는 제품이 없어요</p>
      <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-secondary btn-sm">제품 목록으로 가기</RouterLink>
    </div>

    <template v-else>
      <!-- 상세 정보 (F1108) -->
      <header class="detail-head">
        <div class="detail-tags">
          <span class="tag" :class="categoryTagClass(item.category)">{{ item.category }}</span>
          <span class="tag">{{ item.brand ?? '브랜드 확인 안 됨' }}</span>
        </div>
        <h1 class="detail-title">{{ item.product_name }}</h1>
      </header>

      <div class="detail-body">
        <div class="spec card">
          <dl class="spec-list">
          <div class="spec-row spec-price">
            <dt>가격</dt>
            <dd class="num">{{ fmtPrice(item.price_krw) }}</dd>
          </div>
          <div class="spec-row">
            <dt>성능 점수</dt>
            <dd>
              <span class="meter" role="img" :aria-label="`성능 ${fmtScore(item.performance_score)}점`">
                <i v-for="n in 10" :key="n" :class="{ on: n <= Math.round(item.performance_score) }"></i>
              </span>
              <span class="num">{{ fmtScore(item.performance_score) }} / 10</span>
            </dd>
          </div>
          <div class="spec-row">
            <dt>사용자 평점</dt>
            <dd>
              <span class="meter" role="img" :aria-label="`평점 ${fmtScore(item.user_rating)}점`">
                <i v-for="n in 10" :key="n" :class="{ on: n <= Math.round(item.user_rating) }"></i>
              </span>
              <span class="num">{{ fmtScore(item.user_rating) }} / 10</span>
            </dd>
          </div>
          <div class="spec-row">
            <dt>출시 연도</dt>
            <dd class="num">{{ fmtYear(item.release_year) }}</dd>
          </div>
          <div class="spec-row">
            <dt>제품 번호</dt>
            <dd class="num text-2">{{ item.id }}</dd>
          </div>
          </dl>

          <div class="spec-action">
            <RouterLink :to="{ name: 'PostWrite', params: { itemId: item.id } }" class="btn btn-primary">이 제품 리뷰 쓰기</RouterLink>
          </div>
        </div>

        <!-- 같은 분류 안에서의 위치 (F1109, 선택) -->
        <section class="position card" aria-labelledby="position-title">
          <header class="position-head">
            <h2 id="position-title" class="section-title">{{ item.category }} 안에서의 위치</h2>
            <span class="text-muted">같은 분류 <span class="num">{{ fmtNumber(peers.length) }}</span>개와 비교</span>
          </header>

          <div v-for="m in metrics" :key="m.key" class="metric">
            <div class="metric-top">
              <span class="metric-label">{{ m.label }}</span>
              <span class="metric-rank text-muted">{{ m.rankText }}</span>
            </div>

            <template v-if="m.max > m.min">
              <div class="track" aria-hidden="true">
                <span class="track-median" :style="{ left: `${m.medianPos * 100}%` }"></span>
                <span class="track-dot" :style="{ left: `${m.pos * 100}%` }"></span>
              </div>
              <div class="track-scale text-muted num">
                <span>{{ m.fmt(m.min) }}</span>
                <span class="track-median-label" :style="{ left: `${Math.min(Math.max(m.medianPos, 0.22), 0.78) * 100}%` }">
                  중앙값 {{ m.fmt(m.median) }}
                </span>
                <span>{{ m.fmt(m.max) }}</span>
              </div>
            </template>
            <p v-else class="text-muted">이 분류의 모든 제품이 {{ m.fmt(m.min) }}이라 비교할 수 없어요</p>
          </div>
        </section>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { categoryTagClass } from '@/utils/categoryGroups'
import { fmtNumber, fmtPrice, fmtScore, fmtYear } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })
const route = useRoute()

// 주소의 :itemId 는 문자열이므로 문자열끼리 비교한다
const item = computed(() => props.items.find((it) => String(it.id) === String(route.params.itemId)))

// 목록에서 왔다면 그때의 필터·페이지 그대로 돌아간다 (vue-router 가 history.state.back 에 이전 주소를 남긴다)
const prev = window.history.state?.back
const backTo = typeof prev === 'string' && prev.startsWith('/items') && !/^\/items\/./.test(prev) ? prev : { name: 'ItemsList' }

// 같은 분류의 제품들
const peers = computed(() => (item.value ? props.items.filter((it) => it.category === item.value.category) : []))

function median(sorted) {
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

// 지표마다 분류 안 최솟값·중앙값·최댓값과 이 제품의 순위
const METRICS = [
  { key: 'price_krw', label: '가격', rankWord: '비싼', fmt: (v) => fmtPrice(Math.round(v)) },
  { key: 'performance_score', label: '성능 점수', rankWord: '높은', fmt: (v) => `${fmtScore(v)}점` },
  { key: 'user_rating', label: '사용자 평점', rankWord: '높은', fmt: (v) => `${fmtScore(v)}점` },
]

const metrics = computed(() => {
  if (!item.value) return []
  return METRICS.map((m) => {
    const values = peers.value.map((it) => it[m.key]).sort((a, b) => a - b)
    const min = values[0]
    const max = values[values.length - 1]
    const mid = median(values)
    const v = item.value[m.key]
    const span = max - min || 1
    const rank = values.filter((x) => x > v).length + 1 // 같은 값은 같은 순위
    const ties = values.filter((x) => x === v).length
    return {
      ...m,
      min,
      max,
      median: mid,
      pos: (v - min) / span,
      medianPos: (mid - min) / span,
      rankText: ties > 1 ? `${m.rankWord} 순 ${fmtNumber(rank)}위 (같은 값 ${fmtNumber(ties)}개)` : `${m.rankWord} 순 ${fmtNumber(rank)}위`,
    }
  })
})
</script>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: var(--space-6);
  text-decoration: none;
}
.back::before { content: '‹ '; }
.back:hover { color: var(--color-text); }

.missing { margin-top: var(--space-4); }

/* ---------------------------------------------------------------- 머리 */
.detail-tags { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.detail-title {
  margin-top: var(--space-4);
  max-width: 48rem;
  font-size: var(--text-xl);
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.detail-body {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: var(--space-6);
  align-items: start;
  margin-top: var(--space-10);
}

/* ---------------------------------------------------------------- 사양표 */
.spec { padding: var(--space-2) var(--space-6) var(--space-6); }
.spec-list { margin: 0; }

.spec-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
  min-height: 52px;
  border-bottom: 1px solid var(--color-line);
}
.spec-row dt { color: var(--color-text-muted); font-size: var(--text-sm); }
.spec-row dd { display: inline-flex; align-items: center; gap: var(--space-3); margin: 0; }
.spec-price { min-height: 72px; }
.spec-price dd { font-size: 1.75rem; font-weight: 500; letter-spacing: -0.02em; }

.spec-action { margin-top: var(--space-6); }
.spec-action .btn { width: 100%; }

/* ---------------------------------------------------------------- 분류 안 위치 */
.position { padding: var(--space-6); }
.position-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  margin-bottom: var(--space-2);
}
.position-head .section-title { margin-bottom: 0; font-size: 17px; }

.metric { padding: var(--space-5) 0; }
.metric + .metric { border-top: 1px solid var(--color-line); }
.metric-top { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-4); margin-bottom: var(--space-4); }
.metric-label { font-weight: 500; }

/* 최솟값~최댓값 사이에서 이 제품(호박색 점)과 분류 중앙값(세로선)의 자리 */
.track {
  position: relative;
  height: 8px;
  border-radius: 4px;
  background: var(--color-raised);
}
.track-median {
  position: absolute;
  top: -4px;
  width: 2px;
  height: 16px;
  margin-left: -1px;
  border-radius: 1px;
  background: var(--color-text-muted);
}
.track-dot {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border: 2px solid var(--color-surface);
  border-radius: 50%;
  background: var(--color-accent);
  transform: translate(-50%, -50%);
}
.track-scale {
  position: relative;
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-3);
  font-size: var(--text-xs);
}
/* 중앙값 글자는 세로선 아래에 두되, 양 끝 글자와 겹치지 않게 22~78% 사이로 둔다 */
.track-median-label {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  white-space: nowrap;
  color: var(--color-text-2);
}

@media (max-width: 960px) {
  .detail-body { grid-template-columns: 1fr; margin-top: var(--space-8); }
}
@media (max-width: 640px) {
  .spec, .position { padding-left: var(--space-4); padding-right: var(--space-4); }
  .position-head, .metric-top { flex-direction: column; gap: var(--space-1); }
  /* 좁은 화면에서는 중앙값 글자를 양 끝 값 아래 줄로 내린다 */
  .track-scale { flex-wrap: wrap; }
  .track-median-label { position: static; order: 3; width: 100%; margin-top: var(--space-1); transform: none; }
}
</style>
