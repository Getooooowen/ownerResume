<script setup lang="ts">
// @ts-nocheck
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { profile } from '@/data/profile'
import { lockScroll, scrollToId } from '@/lib/scroll'

const links = [
  { id: 'hero', label: '首页' },
  { id: 'experience', label: '经历' },
  { id: 'skills', label: '技术' },
  { id: 'projects', label: '项目' },
  { id: 'blog', label: '博客' },
  { id: 'about', label: '关于' },
]

const { theme, toggle } = useTheme()
const scrolled = ref(false)
const active = ref('hero')
const menuOpen = ref(false)

let spy: IntersectionObserver | null = null
const onScroll = () => {
  scrolled.value = window.scrollY > 24
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.value = entry.target.id
      }
    },
    { rootMargin: '-42% 0px -52% 0px' },
  )
  links.forEach(({ id }) => {
    const el = document.getElementById(id)
    if (el) spy?.observe(el)
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  spy?.disconnect()
})

watch(menuOpen, (open) => lockScroll(open))

const go = (id: string) => {
  if (id == 'admin')
    return (window.location.href = `${import.meta.env.BASE_URL}admin.html`)
  if (menuOpen.value) {
    menuOpen.value = false
    lockScroll(false)
    setTimeout(() => scrollToId(id), 90)
  } else {
    scrollToId(id)
  }
}
</script>

<template>
  <header class="nav" :class="{ scrolled }">
    <div class="container nav-inner">
      <a class="logo mono" href="#" @click.prevent="go('admin')">
        {{ profile.logo }}<span class="logo-caret">▍</span>
      </a>

      <nav class="nav-links" aria-label="页面导航">
        <a
          v-for="l in links"
          :key="l.id"
          :href="'#' + l.id"
          :class="{ active: active === l.id }"
          @click.prevent="go(l.id)"
        >
          {{ l.label }}
        </a>
      </nav>

      <div class="nav-actions">
        <button
          class="icon-btn"
          :aria-label="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          @click="toggle"
        >
          <!-- 太阳 -->
          <svg
            v-if="theme === 'dark'"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"
            />
          </svg>
          <!-- 月亮 -->
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path
              d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
            />
          </svg>
        </button>

        <button
          class="menu-btn"
          :class="{ open: menuOpen }"
          :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <span /><span />
        </button>
      </div>
    </div>

    <Transition name="menu-fade">
      <nav v-if="menuOpen" class="mobile-menu" aria-label="移动端导航">
        <a
          v-for="(l, i) in links"
          :key="l.id"
          :href="'#' + l.id"
          :style="{ animationDelay: `${i * 55}ms` }"
          @click.prevent="go(l.id)"
        >
          {{ l.label }}
        </a>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 100;
  padding-block: 16px;
  transition: padding 0.35s ease, background-color 0.35s ease, border-color 0.35s ease,
    backdrop-filter 0.35s ease;
  border-bottom: 1px solid transparent;
}
.nav.scrolled {
  padding-block: 10px;
  background: var(--nav-bg);
  backdrop-filter: blur(14px);
  border-bottom-color: var(--border);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.logo {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.logo-caret {
  color: var(--accent);
  animation: caret-blink 1.1s steps(1) infinite;
}
@keyframes caret-blink {
  50% {
    opacity: 0;
  }
}

.nav-links {
  display: flex;
  gap: 30px;
}
.nav-links a {
  position: relative;
  font-size: 14.5px;
  color: var(--text-secondary);
  transition: color 0.25s ease;
  padding-block: 4px;
}
.nav-links a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--gradient-text);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s var(--ease-out);
}
.nav-links a:hover,
.nav-links a.active {
  color: var(--text);
}
.nav-links a.active::after {
  transform: scaleX(1);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: var(--text-secondary);
  transition: color 0.25s ease, background-color 0.25s ease;
}
.icon-btn:hover {
  color: var(--accent);
  background: var(--surface-strong);
}

.menu-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  align-items: center;
}
.menu-btn span {
  width: 18px;
  height: 2px;
  border-radius: 2px;
  background: var(--text);
  transition: transform 0.3s var(--ease-out), opacity 0.3s ease;
}
.menu-btn.open span:nth-child(1) {
  transform: translateY(3.5px) rotate(45deg);
}
.menu-btn.open span:nth-child(2) {
  transform: translateY(-3.5px) rotate(-45deg);
}

.mobile-menu {
  display: none;
}

.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: opacity 0.25s ease;
}
.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
}

@media (max-width: 820px) {
  .nav-links {
    display: none;
  }
  .menu-btn {
    display: inline-flex;
  }
  .mobile-menu {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 6vw 28px;
    background: var(--nav-bg);
    backdrop-filter: blur(18px);
    border-bottom: 1px solid var(--border);
  }
  .mobile-menu a {
    padding: 12px 10px;
    font-size: 19px;
    color: var(--text-secondary);
    border-radius: 10px;
    opacity: 0;
    animation: menu-item-in 0.4s var(--ease-out) forwards;
  }
  .mobile-menu a:hover {
    color: var(--text);
    background: var(--surface-strong);
  }
  @keyframes menu-item-in {
    from {
      opacity: 0;
      transform: translateX(-14px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
}
</style>
