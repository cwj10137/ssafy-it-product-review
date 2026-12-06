<template>
  <div class="landing">
    <!-- 첫 화면: 서비스 이름과 목적, 분류별 평균 가격 -->
    <section class="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" class="hero-title">IT 제품 분석과 <span class="nowrap">리뷰 커뮤니티</span></h1>

      <div class="hero-body">
        <div class="hero-intro">
          <p class="hero-desc">IT 제품의 가격, 성능 점수, 사용자 평점을 비교하고 써 본 제품의 리뷰를 나누는 곳이에요.</p>

          <div class="hero-actions">
            <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-primary">제품 둘러보기</RouterLink>
            <RouterLink :to="{ name: 'Insights' }" class="btn btn-secondary">대시보드 보기</RouterLink>
          </div>

          <dl class="facts">
            <div class="fact">
              <dt>제품</dt>
              <dd class="num">{{ hasItems ? `${fmtNumber(items.length)}개` : '-' }}</dd>
            </div>
            <div class="fact">
              <dt>분류</dt>
              <dd class="num">{{ hasItems ? `${categoryPrices.length}개` : '-' }}</dd>
            </div>
            <div class="fact">
              <dt>출시 연도</dt>
              <dd class="num">{{ years ? `${years.min}–${years.max}년` : '-' }}</dd>
            </div>
          </dl>
        </div>

        <figure class="chart card card-plain">
          <figcaption class="chart-head">
            <span class="chart-title">분류별 평균 가격</span>
            <span class="text-muted">가격이 높은 분류부터</span>
          </figcaption>

          <div class="well">
          <template v-if="hasItems">
            <ol class="bars">
              <li v-for="(row, i) in categoryPrices" :key="row.category" class="bar-row" :class="{ lead: i === 0 }">
                <span class="bar-label">{{ row.category }}</span>
                <span class="bar-track" aria-hidden="true">
                  <span
                    class="bar-fill"
                    :style="{ width: `${(row.avg / axisMax) * 100}%`, animationDelay: `${Math.min(i, 6) * 40}ms` }"
                  ></span>
                </span>
                <span class="bar-value num">{{ fmtManwon(row.avg) }}</span>
              </li>
            </ol>
            <!-- 눈금자: 25만 원마다 짧은 눈금, 100만 원마다 긴 눈금과 숫자 (점수의 10칸 눈금과 같은 표현) -->
            <div class="axis" aria-hidden="true">
              <span></span>
              <span class="ruler">
                <i v-for="t in rulerTicks" :key="t" :class="{ major: t % STEP === 0 }" :style="{ left: `${(t / axisMax) * 100}%` }"></i>
                <span v-for="t in axisTicks" :key="`l${t}`" class="num" :style="{ left: `${(t / axisMax) * 100}%` }">{{ t === 0 ? '0' : `${t / 10000}만` }}</span>
              </span>
              <span></span>
            </div>
          </template>

          <div v-else class="bars" aria-hidden="true">
            <span v-for="n in 10" :key="n" class="bar-row">
              <span class="ghost ghost-label"></span>
              <span class="bar-track"></span>
              <span class="ghost ghost-value"></span>
            </span>
            <p class="text-muted chart-wait">제품 데이터를 불러오면 분류별 평균 가격이 표시돼요</p>
          </div>
          </div>

          <p v-if="hasItems" class="chart-foot text-muted">
            <span>제품 <span class="num">{{ fmtNumber(items.length) }}</span>개 기준</span>
            <span>짧은 눈금 25만 원</span>
          </p>
        </figure>
      </div>
    </section>

    <!-- 주요 화면으로 가는 길 -->
    <section class="section" aria-labelledby="paths-title">
      <h2 id="paths-title" class="section-title">주요 화면</h2>
      <ul class="paths">
        <li v-for="path in paths" :key="path.name">
          <RouterLink :to="{ name: path.name }" class="path">
            <span class="path-title">{{ path.title }}</span>
            <span class="path-desc">{{ path.desc }}</span>
            <span class="path-meta num">{{ path.meta }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 추가 정보 (F1104): 최신 제품 성능 1위와 최근 리뷰 -->
    <div class="extras section">
      <section class="card" aria-labelledby="top-title">
        <header class="block-head">
          <h2 id="top-title" class="section-title">{{ latestYear ? `${latestYear}년 출시 분류별 성능 1위` : '최신 제품 분류별 성능 1위' }}</h2>
          <span class="text-muted">점수가 같으면 평점이 높은 제품</span>
        </header>

        <ul v-if="topItems.length" class="rows">
          <li v-for="item in topItems" :key="item.id ?? item.product_name">
            <component :is="item.id != null ? RouterLink : 'div'" v-bind="itemLinkProps(item)" class="row top-row">
              <span class="top-main">
                <span class="top-name">{{ item.product_name }}</span>
                <span class="top-sub">
                  <span class="tag" :class="categoryTagClass(item.category)">{{ item.category }}</span>
                  <span class="num text-muted">{{ fmtWon(item.price_krw) }}</span>
                </span>
              </span>
              <span class="top-score">
                <span class="meter" role="img" :aria-label="`성능 ${item.performance_score}점`">
                  <i v-for="n in 10" :key="n" :class="{ on: n <= Math.round(item.performance_score) }"></i>
                </span>
                <span class="num">{{ item.performance_score.toFixed(1) }}</span>
              </span>
            </component>
          </li>
        </ul>
        <p v-else class="text-muted">제품 데이터를 불러오면 분류별 1위 제품이 표시돼요</p>
      </section>

      <section class="card" aria-labelledby="reviews-title">
        <header class="block-head">
          <h2 id="reviews-title" class="section-title">최근 리뷰</h2>
          <RouterLink v-if="recentPosts.length" :to="{ name: 'PostsList' }" class="link text-muted">전체 보기</RouterLink>
        </header>

        <ul v-if="recentPosts.length" class="rows">
          <li v-for="post in recentPosts" :key="post.id">
            <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }" class="row review-row">
              <span class="review-title">{{ post.title }}</span>
              <span class="text-muted">{{ itemName(post.itemId) }}</span>
              <span class="num text-muted">{{ fmtDay(post.createdAt) }}</span>
            </RouterLink>
          </li>
        </ul>
        <div v-else class="empty">
          <p>아직 작성된 리뷰가 없어요. 제품 상세 화면에서 첫 리뷰를 남길 수 있어요</p>
          <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-secondary btn-sm">리뷰할 제품 찾기</RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { categoryTagClass } from '@/utils/categoryGroups'
import { fmtNumber } from '@/utils/format'

// App 이 내려 주는 상태
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})

const hasItems = computed(() => props.items.length > 0)

// 가격 표기: 차트는 만 원 단위, 제품 가격은 원 단위
const fmtManwon = (won) => `${fmtNumber(Math.round(won / 10000))}만 원`
const fmtWon = (won) => `${fmtNumber(won)}원`
const fmtDay = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

// 출시 연도 범위
const years = computed(() => {
  if (!hasItems.value) return null
  let min = Infinity
  let max = -Infinity
  for (const it of props.items) {
    if (it.release_year < min) min = it.release_year
    if (it.release_year > max) max = it.release_year
  }
  return { min, max }
})
const latestYear = computed(() => years.value?.max ?? null)

// 분류별 평균 가격 (높은 순)
const categoryPrices = computed(() => {
  const sum = new Map()
  for (const it of props.items) {
    const s = sum.get(it.category) ?? { total: 0, count: 0 }
    s.total += it.price_krw
    s.count += 1
    sum.set(it.category, s)
  }
  return [...sum]
    .map(([category, s]) => ({ category, avg: s.total / s.count }))
    .sort((a, b) => b.avg - a.avg)
})

// 눈금: 가장 비싼 분류를 덮는 100만 원 단위
const STEP = 1_000_000
const axisMax = computed(() => Math.max(STEP, Math.ceil((categoryPrices.value[0]?.avg ?? 0) / STEP) * STEP))
const axisSteps = computed(() => axisMax.value / STEP) // 스타일의 세로선 간격에도 쓴다
const axisTicks = computed(() => Array.from({ length: axisSteps.value + 1 }, (_, i) => i * STEP))
const rulerTicks = computed(() => Array.from({ length: axisSteps.value * 4 + 1 }, (_, i) => (i * STEP) / 4))

const paths = computed(() => [
  {
    name: 'ItemsList',
    title: '제품 목록',
    desc: '분류로 제품을 걸러 보고 제품마다 가격, 성능 점수, 평점을 확인해요',
    meta: hasItems.value ? `${fmtNumber(props.items.length)}개` : '',
  },
  {
    name: 'Insights',
    title: '대시보드',
    desc: '분류별 비교, 가격과 성능의 관계, 출시 연도별 흐름을 차트로 봐요',
    meta: '',
  },
  {
    name: 'PostsList',
    title: '리뷰 게시글',
    desc: '제품마다 리뷰를 쓰고 다른 사람의 리뷰에 댓글을 달아요',
    meta: `${fmtNumber(props.posts.length)}개`,
  },
])

// 가장 최근 출시 연도에서 분류마다 성능이 가장 높은 제품, 상위 5개 분류
// (성능 점수는 10점에서 많이 겹치므로 같은 분류가 다 차지하지 않게 분류당 1개만 고른다)
const byScore = (a, b) => b.performance_score - a.performance_score || b.user_rating - a.user_rating
const topItems = computed(() => {
  if (!latestYear.value) return []
  const best = new Map()
  for (const it of props.items) {
    if (it.release_year !== latestYear.value) continue
    const cur = best.get(it.category)
    if (!cur || byScore(it, cur) < 0) best.set(it.category, it)
  }
  return [...best.values()].sort(byScore).slice(0, 5)
})

function itemLinkProps(item) {
  return item.id != null ? { to: { name: 'ItemDetail', params: { itemId: item.id } } } : {}
}

// 최근 리뷰 3개
const recentPosts = computed(() =>
  [...props.posts].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 3),
)

const itemNameById = computed(() => new Map(props.items.map((it) => [String(it.id), it.product_name])))
const itemName = (itemId) => itemNameById.value.get(String(itemId)) ?? ''
</script>

<style scoped>
/* ---------------------------------------------------------------- 첫 화면 */
.hero { padding-top: var(--space-8); }

.hero-title {
  font-size: var(--text-2xl);
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.035em;
}
.nowrap { white-space: nowrap; }

.hero-body {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: var(--space-12);
  align-items: start;
  margin-top: var(--space-12);
}

.hero-desc {
  font-size: 18px;
  line-height: 1.7;
  color: var(--color-text-2);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

/* 데이터 개요: 카드 대신 사양표처럼 줄로 나눈 목록 */
.facts {
  margin: var(--space-12) 0 0;
  border-top: 1px solid var(--color-line);
}
.fact {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-line);
}
.fact dt { color: var(--color-text-muted); font-size: var(--text-sm); }
.fact dd { margin: 0; font-size: 15px; }

/* ---------------------------------------------------------------- 분류별 평균 가격 */
.chart { margin: 0; padding: var(--space-5); }

.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  margin: var(--space-1) var(--space-1) var(--space-4);
}
.chart-title { font-size: 17px; font-weight: 500; }

.bars {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bar-row,
.axis {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 88px;
  align-items: center;
  gap: var(--space-4);
}
.bar-row { height: 28px; font-size: var(--text-sm); }

.bar-label { color: var(--color-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 150ms var(--ease); }
.bar-value { text-align: right; color: var(--color-text-muted); transition: color 150ms var(--ease); }

/* 막대 뒤 100만 원 간격 세로선은 아래 눈금자의 긴 눈금과 같은 위치 */
.bar-track {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  background-image: linear-gradient(to right, var(--color-line) 1px, transparent 1px);
  background-size: calc(100% / v-bind(axisSteps)) 100%;
}
.bar-fill {
  display: block;
  height: 10px;
  border-radius: 0 2px 2px 0;
  background: var(--color-data);
  transform-origin: left center;
  animation: grow 640ms var(--ease) both;
  transition: background-color 150ms var(--ease);
}

.bar-row.lead .bar-fill { background: var(--color-accent); }
.bar-row.lead .bar-label,
.bar-row.lead .bar-value { color: var(--color-text); }

.bar-row:hover .bar-label,
.bar-row:hover .bar-value { color: var(--color-text); }
.bar-row:not(.lead):hover .bar-fill { background: #6a6a74; }

@keyframes grow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.axis { height: 32px; margin-top: var(--space-2); font-size: var(--text-xs); color: var(--color-text-muted); }
.ruler { position: relative; height: 100%; border-top: 1px solid var(--color-line-strong); }
.ruler i { position: absolute; top: 0; width: 1px; height: 5px; margin-left: -0.5px; background: var(--color-text-muted); opacity: 0.55; }
.ruler i.major { height: 9px; opacity: 1; }
.ruler span { position: absolute; top: 12px; transform: translateX(-50%); }
.ruler span:first-of-type { transform: none; }

.chart-foot {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  margin: var(--space-3) var(--space-1) 0;
  font-size: var(--text-xs);
}

/* 데이터 오기 전 자리 */
.ghost { display: block; height: 8px; border-radius: 2px; background: var(--color-raised); }
.ghost-label { width: 56px; }
.ghost-value { width: 56px; justify-self: end; }
.chart-wait { margin-top: var(--space-4); }

/* ---------------------------------------------------------------- 주요 화면 */
.paths {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}
.paths li { border-bottom: 1px solid var(--color-line); }

.path {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr) 96px;
  align-items: center;
  gap: var(--space-6);
  min-height: 72px;
  padding: var(--space-4);
  color: inherit;
  text-decoration: none;
  transition: background-color 150ms var(--ease);
}
.path:hover { background: var(--color-surface); }
.path-title { font-size: 17px; font-weight: 500; }
.path-desc { color: var(--color-text-2); }
.path-meta { text-align: right; color: var(--color-text-muted); font-size: var(--text-sm); }

/* ---------------------------------------------------------------- 추가 정보 */
.extras {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: var(--space-6);
  align-items: start;
}

.block-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  margin-bottom: var(--space-3);
}
.block-head .section-title { margin-bottom: 0; font-size: 17px; }

.rows { margin: 0; padding: 0; list-style: none; }
.rows li + li { border-top: 1px solid var(--color-line); }

.row {
  display: grid;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-3);
  margin: 0 calc(var(--space-3) * -1);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;
}
a.row { transition: background-color 150ms var(--ease); }
a.row:hover { background: var(--color-raised); }

.top-row { grid-template-columns: minmax(0, 1fr) auto; }
.top-main { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }
.top-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.top-sub { display: flex; align-items: center; gap: var(--space-2); }
.top-score { display: inline-flex; align-items: center; gap: var(--space-3); font-size: var(--text-sm); color: var(--color-text-2); }

.review-row { grid-template-columns: 1fr; gap: 2px; }

/* ---------------------------------------------------------------- 좁은 화면 */
@media (max-width: 960px) {
  .hero-body { grid-template-columns: 1fr; gap: var(--space-10); margin-top: var(--space-8); }
  .facts { margin-top: var(--space-8); }
  .extras { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .hero { padding-top: var(--space-2); }
  .hero-desc { font-size: var(--text-md); }
  .hero-actions .btn { flex: 1; }
  .chart { padding: var(--space-3); }
  .chart .well { padding: var(--space-3) var(--space-3) var(--space-1); }
  /* 좁은 화면에서는 눈금 숫자를 하나 걸러 보여 준다 (눈금선은 그대로) */
  .ruler span:nth-of-type(even) { display: none; }
  .bar-row,
  .axis { grid-template-columns: 72px minmax(0, 1fr) 64px; gap: var(--space-2); }
  .bar-row { font-size: 13px; }
  .path { grid-template-columns: 1fr auto; gap: var(--space-1) var(--space-4); padding: var(--space-4) var(--space-2); }
  .path-desc { grid-column: 1 / -1; grid-row: 2; font-size: var(--text-sm); }
  .block-head { flex-direction: column; gap: var(--space-1); }
  .top-score .meter { display: none; }
}
</style>
