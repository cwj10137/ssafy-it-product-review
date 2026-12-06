<template>
  <NavBar />
  <main class="container">
    <LoadingSpinner v-if="status === 'loading'" message="데이터를 불러오는 중..." />
    <p v-else-if="status === 'error'">데이터를 불러오지 못했습니다: {{ error }}</p>
    <!--
      화면(View)에는 필요한 상태를 props 로 내려 주고, 바꾸는 일은 이벤트로 올려 받는다.
      View 는 받은 상태를 직접 고치지 않고 emit 으로 App 에 알린다.
    -->
    <RouterView v-else v-slot="{ Component, route }">
      <component
        :is="Component"
        v-bind="viewProps(route.name)"
        @create-post="createPost"
        @add-comment="addComment"
      />
    </RouterView>
  </main>
</template>

<script setup>
// 앱 전체가 함께 쓰는 상태(항목 데이터, 게시글)를 App 한 곳에서 관리한다.
import { onMounted, ref, shallowRef, watch } from 'vue'
import { RouterView } from 'vue-router'
import axios from 'axios'
import NavBar from '@/components/NavBar.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { parseJsonl, preprocess, summarize } from '@/utils/preprocess'

// ---------------------------------------------------------------- 항목 데이터
const items = shallowRef([]) // 약 10,000건은 바뀌지 않으므로 깊은 반응형이 필요 없다
const status = ref('idle') // idle | loading | ready | error
const error = ref('')
const DATA_URL = `${import.meta.env.BASE_URL}data/technology_it.jsonl`

async function load() {
  status.value = 'loading'
  try {
    // JSONL 은 JSON 배열이 아니므로 문자열 그대로 받아 줄 단위로 파싱한다
    const { data } = await axios.get(DATA_URL, { responseType: 'text', transformResponse: (d) => d })
    const errors = []
    const rows = parseJsonl(data, errors)
    const result = preprocess(rows, errors)
    const lineCount = data.split(/\r?\n/).filter((l) => l.trim() !== '').length
    const report = summarize(lineCount, result, errors)
    console.info(
      `[preprocess] 원본 ${report.sourceLines}줄 → 항목 ${report.items}건 (건너뜀 ${report.skipped}건, 미확인 브랜드 ${report.brandNull}건)`,
    )
    if (errors.length) console.warn('[preprocess] 건너뛴 줄', errors)
    items.value = result
    status.value = 'ready'
  } catch (e) {
    error.value = e.message
    status.value = 'error'
  }
}
onMounted(load)

// ---------------------------------------------------------------- 게시글·댓글
// 백엔드가 없으므로 localStorage 에 저장해 새로고침 후에도 유지한다.
// 게시글 하나의 모양은 자유롭게 정한다. 예) { id, itemId, title, content, createdAt, comments: [] }
const STORAGE_KEY = '11-pjt.posts'
const posts = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
watch(posts, (v) => localStorage.setItem(STORAGE_KEY, JSON.stringify(v)), { deep: true })

// 게시글: { id, itemId, title, content, createdAt, comments: [] }
// 댓글  : { id, content, createdAt }
// id 는 숫자로 저장한다. 주소의 :postId 는 문자열이므로 화면에서 String(post.id) 로 비교한다.
const nextId = (list) => list.reduce((max, x) => Math.max(max, Number(x.id) || 0), 0) + 1

// PostWriteView 는 { itemId, title, content } 를 보낸다. id·작성 시각·댓글 배열은 App 이 붙인다.
function createPost({ itemId, title, content }) {
  const post = {
    id: nextId(posts.value),
    itemId: Number(itemId),
    title: title.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString(),
    comments: [],
  }
  posts.value.push(post)
  return post
}

function addComment({ postId, content }) {
  const post = posts.value.find((p) => String(p.id) === String(postId))
  if (!post) return
  post.comments.push({
    id: nextId(post.comments),
    content: content.trim(),
    createdAt: new Date().toISOString(),
  })
}

// ---------------------------------------------------------------- View 별로 내려 줄 props
// 화면이 선언하지 않은 값은 내려 주지 않는다. (선언하지 않은 props 는 HTML 속성으로 붙는다)
function viewProps(name) {
  if (name === 'ItemsList' || name === 'ItemDetail' || name === 'Insights') return { items: items.value }
  if (name === 'PostsList') return { posts: posts.value, items: items.value }
  return { items: items.value, posts: posts.value }
}
</script>
