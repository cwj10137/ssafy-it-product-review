<template>
  <section>
    <header class="page-header">
      <h1 class="page-title">리뷰 게시글</h1>
      <p class="page-desc">제품을 써 본 사람들이 남긴 리뷰예요. 새 리뷰는 제품 상세 화면에서 쓸 수 있어요.</p>
    </header>

    <div v-if="sorted.length === 0" class="empty">
      <p>아직 작성된 리뷰가 없어요</p>
      <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-secondary">제품 둘러보고 리뷰 쓰기</RouterLink>
    </div>

    <template v-else>
      <p class="text-muted count">리뷰 <span class="num">{{ fmtNumber(sorted.length) }}</span>개 · 최신순</p>
      <ul class="post-list">
        <li v-for="post in sorted" :key="post.id">
          <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }" class="card card-link post-row">
            <div class="post-main">
              <h2 class="post-title">{{ post.title }}</h2>
              <p class="post-preview text-2">{{ post.content }}</p>
            </div>
            <div class="post-meta text-muted">
              <span class="item-ref">
                <template v-if="itemById.get(post.itemId)">
                  <span class="tag" :class="categoryTagClass(itemById.get(post.itemId).category)">{{ itemById.get(post.itemId).category }}</span>
                  <span class="item-name text-2" :title="itemById.get(post.itemId).product_name">{{ itemById.get(post.itemId).product_name }}</span>
                </template>
                <span v-else class="tag">제품 {{ post.itemId }}</span>
              </span>
              <span class="num">{{ fmtDay(post.createdAt) }}</span>
              <span class="num">댓글 {{ post.comments?.length ?? 0 }}</span>
            </div>
          </RouterLink>
        </li>
      </ul>
    </template>
  </section>
</template>

<script setup>
// 작성된 전체 게시글 목록. 누르면 게시글 상세(PostDetail)로 이동한다.
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { fmtDay, fmtNumber } from '@/utils/format'
import { categoryTagClass } from '@/utils/categoryGroups'

// App 이 내려 주는 게시글과 항목 데이터
const props = defineProps({
  posts: { type: Array, required: true },
  items: { type: Array, required: true },
})

// 게시글의 itemId 로 제품을 바로 찾기 위한 Map (1만 건을 글마다 find 하지 않는다)
const itemById = computed(() => new Map(props.items.map((it) => [it.id, it])))

// 최신 글이 위로
const sorted = computed(() => [...props.posts].sort((a, b) => (b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : b.id - a.id)))
</script>

<style scoped>
.count { margin-bottom: var(--space-4); }
.post-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-3); }
.post-row { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-6); padding: var(--space-5); }
.post-main { min-width: 0; }
.post-title { font-size: var(--text-md); font-weight: 500; }
.post-preview {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.post-meta { display: flex; flex-direction: column; align-items: flex-end; gap: var(--space-1); flex-shrink: 0; max-width: 45%; }
.item-ref { display: inline-flex; align-items: center; gap: var(--space-2); min-width: 0; max-width: 100%; }
.item-name { font-size: var(--text-sm); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 640px) {
  .post-row { flex-direction: column; gap: var(--space-3); }
  .post-meta { flex-direction: row; align-items: center; gap: var(--space-3); }
}
</style>
