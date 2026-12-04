<template>
  <div class="loading" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <p>{{ message }}</p>
  </div>
</template>

<script setup>
// 로딩 표시
defineProps({ message: { type: String, default: '불러오는 중...' } })
</script>

<style scoped>
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 0;
  color: var(--color-text-2, #a6a6ae);
}
.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid var(--color-line, rgba(236, 236, 240, 0.08));
  border-top-color: var(--color-accent, #f0a63a);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 2.4s;
  }
}
</style>
