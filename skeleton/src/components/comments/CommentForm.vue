<template>
  <form class="comment-form" novalidate @submit.prevent="submit">
    <div class="field">
      <label class="label" for="comment-content">댓글 쓰기</label>
      <textarea
        id="comment-content"
        v-model="content"
        class="textarea comment-input"
        :maxlength="MAX"
        placeholder="이 리뷰에 대한 생각을 남겨 주세요"
        :aria-invalid="!!error"
        aria-describedby="comment-msg"
      ></textarea>
      <p v-if="error" id="comment-msg" class="field-error">{{ error }}</p>
      <p v-else id="comment-msg" class="field-help">{{ content.trim().length }} / {{ MAX }}자</p>
    </div>
    <div class="actions">
      <button type="submit" class="btn btn-secondary">댓글 등록</button>
    </div>
  </form>
</template>

<script setup>
// 댓글 작성 폼. 저장은 App 이 하므로 작성한 댓글 내용(문자열)을 'add' 이벤트로 부모(PostDetailView)에 넘긴다.
import { ref } from 'vue'

const emit = defineEmits(['add'])

const MAX = 300
const content = ref('')
const error = ref('')

function submit() {
  const c = content.value.trim()
  error.value = !c ? '댓글 내용을 입력해 주세요' : c.length > MAX ? `댓글은 ${MAX}자까지 쓸 수 있어요` : ''
  if (error.value) return
  emit('add', c)
  content.value = ''
}
</script>

<style scoped>
.comment-input { min-height: 96px; }
.actions { display: flex; justify-content: flex-end; }
</style>
