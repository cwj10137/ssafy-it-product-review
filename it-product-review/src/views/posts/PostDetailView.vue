<template>
  <section>
    <RouterLink :to="{ name: 'PostsList' }" class="back link text-muted">리뷰 게시글</RouterLink>

    <div v-if="!post" class="empty">
      <p>게시글을 찾을 수 없어요</p>
      <RouterLink :to="{ name: 'PostsList' }" class="btn btn-secondary btn-sm">목록으로</RouterLink>
    </div>

    <template v-else>
      <header class="page-header">
        <h1 class="page-title">{{ post.title }}</h1>
        <p class="text-muted post-date num">{{ fmtDate(post.createdAt) }}</p>
      </header>

      <div class="detail-layout">
        <article class="card post-body">
          <p class="content">{{ post.content }}</p>
        </article>

        <aside class="ref">
          <p class="label ref-label">리뷰한 제품</p>
          <ItemCard v-if="item" :item="item" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" />
          <p v-else class="empty">제품 {{ post.itemId }}을 찾을 수 없어요</p>
        </aside>
      </div>

      <section class="comments section">
        <h2 class="section-title">댓글 <span class="num text-muted">{{ post.comments.length }}</span></h2>

        <ul v-if="post.comments.length" class="comment-list">
          <li v-for="c in post.comments" :key="c.id" class="comment">
            <p class="comment-text">{{ c.content }}</p>
            <p class="text-muted num">{{ fmtDate(c.createdAt) }}</p>
          </li>
        </ul>
        <p v-else class="text-muted no-comment">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>

        <div class="card comment-form-card">
          <CommentForm @add="onAdd" />
        </div>
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import CommentForm from '@/components/comments/CommentForm.vue'
import { fmtDate } from '@/utils/format'

// 상태는 props 로 받고, 댓글 작성은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['add-comment'])
const route = useRoute()

// :postId 는 문자열, 게시글 id 는 숫자다
const post = computed(() => props.posts.find((p) => String(p.id) === route.params.postId))
const item = computed(() => props.items.find((it) => it.id === post.value?.itemId))

function onAdd(content) {
  emit('add-comment', { postId: post.value.id, content })
}
</script>

<style scoped>
.back { display: inline-block; margin-bottom: var(--space-6); }
.post-date { margin-top: var(--space-2); }
.detail-layout { display: grid; grid-template-columns: 1fr 300px; gap: var(--space-6); align-items: start; }
.content { white-space: pre-wrap; }
.ref-label { margin-bottom: var(--space-3); }
.comments { margin-top: var(--space-12); }
.comment-list { list-style: none; margin: 0 0 var(--space-6); padding: 0; }
.comment { padding: var(--space-4) 0; border-bottom: 1px solid var(--color-line); }
.comment-text { white-space: pre-wrap; margin-bottom: var(--space-1); }
.no-comment { margin-bottom: var(--space-6); }
@media (max-width: 800px) {
  .detail-layout { grid-template-columns: 1fr; }
}
</style>
