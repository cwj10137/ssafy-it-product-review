<template>
  <form class="post-form" novalidate @submit.prevent="submit">
    <div class="field">
      <label class="label" for="post-title">제목</label>
      <input
        id="post-title"
        v-model="title"
        class="input"
        type="text"
        :maxlength="TITLE_MAX"
        placeholder="예) 가격 대비 성능이 기대 이상이에요"
        :aria-invalid="!!errors.title"
        aria-describedby="post-title-msg"
      />
      <p v-if="errors.title" id="post-title-msg" class="field-error">{{ errors.title }}</p>
      <p v-else id="post-title-msg" class="field-help">{{ title.trim().length }} / {{ TITLE_MAX }}자</p>
    </div>

    <div class="field">
      <label class="label" for="post-content">내용</label>
      <textarea
        id="post-content"
        v-model="content"
        class="textarea"
        placeholder="써 본 경험, 장단점, 추천 대상 등을 자유롭게 적어 주세요"
        :aria-invalid="!!errors.content"
        aria-describedby="post-content-msg"
      ></textarea>
      <p v-if="errors.content" id="post-content-msg" class="field-error">{{ errors.content }}</p>
      <p v-else id="post-content-msg" class="field-help">{{ CONTENT_MIN }}자 이상 적어 주세요</p>
    </div>

    <div class="actions">
      <slot name="cancel"></slot>
      <button type="submit" class="btn btn-primary">리뷰 등록</button>
    </div>
  </form>
</template>

<script setup>
// 게시글 입력 폼. 입력값을 확인한 뒤 { title, content } 를 'submit' 이벤트로 부모(PostWriteView)에 넘긴다. 저장은 App 이 한다.
import { reactive, ref, watch } from 'vue'

const emit = defineEmits(['submit'])

const TITLE_MAX = 60
const CONTENT_MIN = 10

const title = ref('')
const content = ref('')
const errors = reactive({ title: '', content: '' })
let tried = false

function validate() {
  const t = title.value.trim()
  const c = content.value.trim()
  errors.title = !t ? '제목을 입력해 주세요' : t.length > TITLE_MAX ? `제목은 ${TITLE_MAX}자까지 쓸 수 있어요` : ''
  errors.content = !c ? '내용을 입력해 주세요' : c.length < CONTENT_MIN ? `내용을 ${CONTENT_MIN}자 이상 적어 주세요` : ''
  return !errors.title && !errors.content
}

// 한 번 등록을 눌러 본 뒤에는 입력할 때마다 다시 확인한다
watch([title, content], () => tried && validate())

function submit() {
  tried = true
  if (!validate()) return
  emit('submit', { title: title.value.trim(), content: content.value.trim() })
}
</script>

<style scoped>
.actions { display: flex; justify-content: flex-end; gap: var(--space-3); }
</style>
