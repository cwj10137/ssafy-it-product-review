<template>
  <header class="navbar">
    <nav class="navbar-inner" aria-label="주요 메뉴">
      <RouterLink :to="{ name: 'Landing' }" class="brand">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="brand-name">IT 제품 분석과 리뷰 커뮤니티</span>
      </RouterLink>

      <ul class="menu">
        <li v-for="link in links" :key="link.name">
          <RouterLink
            :to="{ name: link.name }"
            class="menu-link"
            :class="{ active: isActive(link) }"
            :aria-current="isActive(link) ? 'page' : undefined"
          >
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<script setup>
// 모든 화면 위에 보이는 공통 네비게이션 (App.vue 에서 한 번만 그린다)
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

// prefix: 이 경로로 시작하는 화면에서는 해당 메뉴를 선택 상태로 보여 준다
const links = [
  { name: 'Landing', label: '홈', prefix: null },
  { name: 'ItemsList', label: '제품 목록', prefix: '/items' },
  { name: 'Insights', label: '대시보드', prefix: '/insights' },
  { name: 'PostsList', label: '리뷰 게시글', prefix: '/posts' },
]

function isActive(link) {
  if (!link.prefix) return route.path === '/'
  return route.path === link.prefix || route.path.startsWith(`${link.prefix}/`)
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid var(--color-line);
}

.navbar-inner {
  max-width: 1200px;
  height: var(--nav-height);
  margin: 0 auto;
  padding: 0 var(--space-6);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text);
  text-decoration: none;
  border-radius: var(--radius-sm);
}

/* 10칸 눈금을 줄인 표시: 높이가 다른 막대 네 개 */
.brand-mark {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 18px;
}
.brand-mark i { width: 4px; border-radius: 1px; background: var(--color-accent); }
.brand-mark i:nth-child(1) { height: 7px; }
.brand-mark i:nth-child(2) { height: 12px; }
.brand-mark i:nth-child(3) { height: 18px; }
.brand-mark i:nth-child(4) { height: 10px; background: var(--color-text-muted); }

.brand-name { font-size: 15px; font-weight: 600; white-space: nowrap; }

.menu {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-link {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-2);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 150ms var(--ease), color 150ms var(--ease);
}
.menu-link:hover { background: var(--color-raised); color: var(--color-text); }
.menu-link.active { background: var(--color-accent-soft); color: var(--color-accent); }

/* 좁은 화면: 서비스 이름 아래로 메뉴를 내린다 */
@media (max-width: 720px) {
  .navbar-inner {
    height: auto;
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4) var(--space-2);
  }
  .menu { justify-content: space-between; }
  .menu li { flex: 1; }
  .menu-link { justify-content: center; width: 100%; padding: 0 var(--space-1); }
}
</style>
