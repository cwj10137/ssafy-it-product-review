<template>
  <section>
    <div v-if="!item" class="empty">
      <p>주소의 번호({{ route.params.itemId }})에 해당하는 제품이 없어요</p>
      <RouterLink :to="{ name: 'ItemsList' }" class="btn btn-secondary btn-sm">제품 목록으로 가기</RouterLink>
    </div>
    <template v-else>
      <header class="page-header">
        <h1 class="page-title">리뷰 쓰기</h1>
        <p class="page-desc">아래 제품에 대한 리뷰를 남겨요.</p>
      </header>

      <div class="write-layout">
        <aside class="ref">
          <p class="label ref-label">리뷰할 제품</p>
          <ItemCard :item="item" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" />
        </aside>

        <div class="card">
          <PostForm @submit="onSubmit">
            <template #cancel>
              <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="btn btn-ghost">취소</RouterLink>
            </template>
          </PostForm>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, nextTick } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PostForm from '@/components/posts/PostForm.vue'

// 상태는 props 로 받고, 게시글 저장은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['create-post'])
const route = useRoute()
const router = useRouter()

// :itemId 는 문자열, 항목 id 는 숫자다
const item = computed(() => props.items.find((it) => String(it.id) === route.params.itemId))

// PostForm 이 넘긴 { title, content } 에 제품 id 를 붙여 App 에 보낸다. 저장 후 방금 쓴 글로 이동한다
async function onSubmit({ title, content }) {
  const before = new Set(props.posts.map((p) => p.id))
  emit('create-post', { itemId: item.value.id, title, content })
  await nextTick()
  const created = props.posts.find((p) => !before.has(p.id))
  router.push(created ? { name: 'PostDetail', params: { postId: created.id } } : { name: 'PostsList' })
}
</script>

<style scoped>
.write-layout { display: grid; grid-template-columns: 300px 1fr; gap: var(--space-6); align-items: start; }
.ref-label { margin-bottom: var(--space-3); }
@media (max-width: 800px) {
  .write-layout { grid-template-columns: 1fr; }
}
</style>
