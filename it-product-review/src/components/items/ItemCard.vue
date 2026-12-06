<template>
  <component :is="to ? RouterLink : 'article'" :to="to" class="item-card card" :class="{ 'card-link': to }">
    <div class="item-meta">
      <span class="tag" :class="categoryTagClass(item.category)">{{ item.category }}</span>
      <span class="text-muted num">{{ fmtYear(item.release_year) }} 출시</span>
    </div>

    <h3 class="item-name" :title="item.product_name">{{ item.product_name }}</h3>

    <p class="item-price num">{{ fmtPrice(item.price_krw) }}</p>

    <dl class="item-scores">
      <div class="score">
        <dt>성능</dt>
        <dd>
          <span class="meter" role="img" :aria-label="`성능 ${fmtScore(item.performance_score)}점`">
            <i v-for="n in 10" :key="n" :class="{ on: n <= Math.round(item.performance_score) }"></i>
          </span>
          <span class="num">{{ fmtScore(item.performance_score) }}</span>
        </dd>
      </div>
      <div class="score">
        <dt>평점</dt>
        <dd>
          <span class="meter" role="img" :aria-label="`평점 ${fmtScore(item.user_rating)}점`">
            <i v-for="n in 10" :key="n" :class="{ on: n <= Math.round(item.user_rating) }"></i>
          </span>
          <span class="num">{{ fmtScore(item.user_rating) }}</span>
        </dd>
      </div>
    </dl>
  </component>
</template>

<script setup>
// 항목 하나를 카드로 보여 준다. 목록(ItemsListView)과 게시글 작성(PostWriteView)에서 함께 쓴다.
// 사용: <ItemCard :item="item" />                         카드만 보여 줄 때
//       <ItemCard :item="item" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" />  누르면 이동
import { RouterLink } from 'vue-router'
import { categoryTagClass } from '@/utils/categoryGroups'
import { fmtPrice, fmtScore, fmtYear } from '@/utils/format'

defineProps({
  item: { type: Object, required: true },
  to: { type: [Object, String], default: null },
})
</script>

<style scoped>
.item-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 100%;
  padding: var(--space-5);
}

.item-meta { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }

.item-name {
  min-height: 3em; /* 두 줄 자리를 잡아 카드 높이를 맞춘다 */
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-price { font-size: var(--text-lg); font-weight: 500; letter-spacing: -0.01em; }

.item-scores {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: auto 0 0;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-line);
}
.score { display: flex; align-items: center; justify-content: space-between; }
.score dt { color: var(--color-text-muted); font-size: var(--text-sm); }
.score dd { display: inline-flex; align-items: center; gap: var(--space-3); margin: 0; font-size: var(--text-sm); color: var(--color-text-2); }
.score .num { min-width: 2.2em; text-align: right; }
</style>
