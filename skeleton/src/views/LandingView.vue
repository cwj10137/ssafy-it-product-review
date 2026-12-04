<template>
  <div class="landing">
    <!-- 첫 화면: 서비스 이름과 목적, 분류별 평균 가격 -->
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-text">
        <h1 id="hero-title" class="hero-title">IT 제품 분석과<br />리뷰 커뮤니티</h1>
        <p class="hero-desc">{{ summary }}</p>
        <div class="hero-actions">
          <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-primary">제품 둘러보기</RouterLink>
          <RouterLink :to="{ name: 'Insights' }" class="btn btn-secondary">대시보드 보기</RouterLink>
        </div>
      </div>

      <figure class="price-panel card">
        <figcaption class="panel-head">
          <span class="panel-title">분류별 평균 가격</span>
          <span class="text-muted">{{ hasItems ? `제품 ${fmtNumber(items.length)}개 기준` : '데이터 준비 중' }}</span>
        </figcaption>

        <ol v-if="hasItems" class="price-list">
          <li v-for="(row, i) in categoryPrices" :key="row.category" class="price-row">
            <span class="price-cat">{{ row.category }}</span>
            <span class="price-bar" aria-hidden="true">
              <span
                class="price-fill"
                :class="{ lead: i === 0 }"
                :style="{ width: `${row.ratio * 100}%`, animationDelay: `${Math.min(i, 8) * 30}ms` }"
              ></span>
            </span>
            <span class="price-value num">{{ fmtPrice(row.avg) }}</span>
          </li>
        </ol>
        <div v-else class="price-list price-list-empty" aria-hidden="true">
          <span v-for="n in 8" :key="n" class="price-row">
            <span class="ghost ghost-text"></span>
            <span class="price-bar"><span class="ghost" :style="{ width: `${100 - n * 10}%` }"></span></span>
            <span class="ghost ghost-num"></span>
          </span>
        </div>
      </figure>
    </section>

    <!-- 주요 화면으로 가는 길 -->
    <section class="section" aria-labelledby="paths-title">
      <h2 id="paths-title" class="section-title">이 서비스에서 할 수 있는 일</h2>
      <ul class="paths">
        <li v-for="path in paths" :key="path.name">
          <RouterLink :to="{ name: path.name }" class="path">
            <span class="path-title">{{ path.title }}</span>
            <span class="path-desc">{{ path.desc }}</span>
            <span class="path-meta text-muted">{{ path.meta }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 추가 정보 (F1104): 최신 제품 성능 순위와 최근 리뷰 -->
    <div class="extras section">
      <section class="card top-card" aria-labelledby="top-title">
        <header class="block-head">
          <h2 id="top-title" class="section-title">{{ latestYear ? `${latestYear}년 출시 분류별 성능 1위` : '최신 제품 성능 1위' }}</h2>
          <span class="text-muted">점수가 같으면 평점이 높은 제품</span>
        </header>

        <ol v-if="topItems.length" class="top-list">
          <li v-for="item in topItems" :key="item.id ?? item.product_name">
            <component :is="item.id != null ? RouterLink : 'div'" v-bind="itemLinkProps(item)" class="top-row">
              <span class="top-main">
                <span class="top-name">{{ item.product_name }}</span>
                <span class="top-sub">
                  <span class="tag">{{ item.category }}</span>
                  <span class="num text-muted">{{ fmtPrice(item.price_krw) }}</span>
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
        </ol>
        <p v-else class="text-muted">제품 데이터를 불러오면 순위가 표시돼요</p>
      </section>

      <section class="card reviews-card" aria-labelledby="reviews-title">
        <header class="block-head">
          <h2 id="reviews-title" class="section-title">최근 리뷰</h2>
          <RouterLink v-if="recentPosts.length" :to="{ name: 'PostsList' }" class="link">전체 보기</RouterLink>
        </header>

        <ul v-if="recentPosts.length" class="review-list">
          <li v-for="post in recentPosts" :key="post.id">
            <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }" class="review-row">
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
import { fmtNumber } from '@/utils/format'

// App 이 내려 주는 상태
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})

const hasItems = computed(() => props.items.length > 0)

const fmtPrice = (won) => `${fmtNumber(Math.round(won / 1000) * 1000)}원`
const fmtDay = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

// 연도 범위와 분류 수로 소개 문장을 만든다
const years = computed(() => {
  let min = Infinity
  let max = -Infinity
  for (const it of props.items) {
    if (it.release_year < min) min = it.release_year
    if (it.release_year > max) max = it.release_year
  }
  return hasItems.value ? { min, max } : null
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
  const rows = [...sum].map(([category, s]) => ({ category, avg: s.total / s.count }))
  rows.sort((a, b) => b.avg - a.avg)
  const max = rows[0]?.avg || 1
  return rows.map((r) => ({ ...r, ratio: r.avg / max }))
})

const summary = computed(() => {
  const base = '가격과 성능, 사용자 평점을 한눈에 비교하고 써 본 제품의 리뷰를 나눠요.'
  if (!years.value) return `IT 제품의 ${base}`
  const { min, max } = years.value
  return `${min}년부터 ${max}년까지 출시된 IT 제품 ${fmtNumber(props.items.length)}개를 ${categoryPrices.value.length}개 분류로 모았어요. ${base}`
})

const paths = computed(() => [
  {
    name: 'ItemsList',
    title: '제품 목록',
    desc: '분류별로 제품을 걸러 보고 가격, 성능 점수, 평점을 확인해요',
    meta: hasItems.value ? `제품 ${fmtNumber(props.items.length)}개` : '',
  },
  {
    name: 'Insights',
    title: '대시보드',
    desc: '분류별 비교, 가격과 성능의 관계, 출시 연도별 흐름을 차트로 봐요',
    meta: '필터로 조건 바꾸기',
  },
  {
    name: 'PostsList',
    title: '리뷰 게시글',
    desc: '제품마다 리뷰를 쓰고 다른 사람의 리뷰에 댓글을 달아요',
    meta: `리뷰 ${fmtNumber(props.posts.length)}개`,
  },
])

// 가장 최근 출시 연도에서 분류마다 성능이 가장 높은 제품, 상위 5개 분류
// (성능 점수는 10점에서 많이 겹치므로 같은 분류가 순위를 다 차지하지 않게 분류당 1개만 고른다)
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
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 520px);
  gap: var(--space-12);
  align-items: center;
  padding-top: var(--space-12);
}

.hero-title {
  font-size: var(--text-2xl);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.03em;
}

.hero-desc {
  margin-top: var(--space-6);
  max-width: 34rem;
  font-size: 18px;
  line-height: 1.65;
  color: var(--color-text-2);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.price-panel {
  margin: 0;
  padding: var(--space-6);
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-line);
}
.panel-title { font-weight: 600; }

.price-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.price-row {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr) 96px;
  align-items: center;
  gap: var(--space-3);
  height: 24px;
  font-size: 13px;
}
.price-cat { color: var(--color-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.price-value { text-align: right; font-size: var(--text-xs); color: var(--color-text-2); }

.price-bar { height: 8px; border-radius: 2px; background: var(--color-bg); overflow: hidden; }
.price-fill {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: #aab4bf;
  transform-origin: left center;
  animation: grow 600ms var(--ease) both;
}
.price-fill.lead { background: var(--color-accent); }

@keyframes grow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

/* 데이터 오기 전 자리 */
.ghost { display: block; height: 8px; border-radius: 2px; background: var(--color-raised); }
.ghost-text { width: 56px; }
.ghost-num { width: 64px; justify-self: end; }
.price-list-empty .price-row { height: 24px; }

/* ---------------------------------------------------------------- 할 수 있는 일 */
.paths {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}
.paths li { border-bottom: 1px solid var(--color-line); }

.path {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-6);
  min-height: 64px;
  padding: var(--space-3) var(--space-4);
  color: inherit;
  text-decoration: none;
  transition: background-color 150ms var(--ease);
}
.path:hover { background: var(--color-surface); }
.path:hover .path-title { color: var(--color-accent); }
.path-title { font-weight: 600; transition: color 150ms var(--ease); }
.path-desc { color: var(--color-text-2); }
.path-meta { white-space: nowrap; }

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
.block-head .section-title { margin-bottom: 0; }

.top-card,
.reviews-card { padding: var(--space-6); }

.top-list,
.review-list { margin: 0; padding: 0; list-style: none; }
.top-list li + li,
.review-list li + li { border-top: 1px solid var(--color-line); }

.top-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-2);
  margin: 0 calc(var(--space-2) * -1);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;
}
a.top-row { transition: background-color 150ms var(--ease); }
a.top-row:hover { background: var(--color-bg); }

.top-main { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }
.top-name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.top-sub { display: flex; align-items: center; gap: var(--space-2); }
.top-score { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }

.review-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--space-3) var(--space-2);
  margin: 0 calc(var(--space-2) * -1);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;
  transition: background-color 150ms var(--ease);
}
.review-row:hover { background: var(--color-bg); }
.review-title { font-weight: 500; }

/* ---------------------------------------------------------------- 좁은 화면 */
@media (max-width: 960px) {
  .hero { grid-template-columns: 1fr; gap: var(--space-10); padding-top: var(--space-6); }
  .extras { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .hero-desc { font-size: var(--text-md); }
  .hero-actions .btn { flex: 1; }
  .price-panel, .top-card, .reviews-card { padding: var(--space-4); }
  .price-row { grid-template-columns: 72px minmax(0, 1fr) 84px; gap: var(--space-2); }
  .path { grid-template-columns: 1fr; gap: var(--space-1); padding: var(--space-4) var(--space-2); }
  .top-score .meter { display: none; }
  .block-head { flex-direction: column; gap: var(--space-1); }
}
</style>
