<script setup lang="ts">
import { profile } from '@/data/profile'
import { scrollToId } from '@/lib/scroll'

const year = new Date().getFullYear()

const links = [
  { id: 'experience', label: '经历' },
  { id: 'skills', label: '技术' },
  { id: 'projects', label: '项目' },
  { id: 'blog', label: '博客' },
  { id: 'about', label: '关于' },
]
</script>

<template>
  <footer class="footer">
    <div class="container footer-inner">
      <p class="footer-left mono">
        © {{ year }} {{ profile.name }} · Built with Vue 3 + GSAP
      </p>

      <nav class="footer-links mono" aria-label="页脚导航">
        <a v-for="l in links" :key="l.id" :href="'#' + l.id" @click.prevent="scrollToId(l.id)">
          {{ l.label }}
        </a>
      </nav>

      <button class="to-top mono" @click="scrollToId('hero')">TOP ↑</button>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--border);
  padding-block: 30px;
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.footer-left {
  font-size: 12.5px;
  color: var(--text-faint);
}

.footer-links {
  display: flex;
  gap: 22px;
}
.footer-links a {
  font-size: 12.5px;
  color: var(--text-faint);
  transition: color 0.25s ease;
}
.footer-links a:hover {
  color: var(--accent);
}

.to-top {
  font-size: 12.5px;
  color: var(--text-secondary);
  letter-spacing: 0.1em;
  transition: color 0.25s ease;
}
.to-top:hover {
  color: var(--accent);
}
</style>
