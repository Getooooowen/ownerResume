<script setup lang="ts">
// @ts-nocheck
import { onMounted, onUnmounted, ref } from 'vue'
import { getPost, type BlogPost } from '@/api/posts'
import { useTheme } from '@/composables/useTheme'
import { renderMarkdown } from '@/lib/markdown'

const baseUrl = import.meta.env.BASE_URL

const post = ref<BlogPost | null>(null)
const html = ref('')
const error = ref('')
const loading = ref(true)
const progress = ref(0)

const { theme, toggle } = useTheme()
const id = Number(new URLSearchParams(window.location.search).get('id') || 0)

const formatDate = (value: string) =>
  value ? value.slice(0, 10).replaceAll('-', '.') : ''

const goBack = () => {
  window.location.href = `${import.meta.env.BASE_URL}index.html#blog`
}
const toTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0
}

onMounted(async () => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  if (!id) {
    error.value = '缺少文章 id'
    loading.value = false
    return
  }

  try {
    const result = await getPost(id)

    post.value = result.post
    html.value = renderMarkdown(result.post.content || '')
    document.title = `${result.post.title} · 冯肖骁`
  } catch (err) {
    error.value = err instanceof Error ? err.message : '文章加载失败'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="article-page">
    <div class="read-progress" :style="{ width: `${progress}%` }" />

    <header class="article-top">
      <div class="container article-top-inner">
        <button class="back-link select-none" @click="goBack">← 返回博客</button>
        <div class="top-actions">
          <a :href="`${baseUrl}index.html`">主站</a>
          <button @click="toggle">
            {{ theme === 'dark' ? '☀ 浅色' : '☾ 深色' }}
          </button>
        </div>
      </div>
    </header>

    <main class="container article-main">
      <p v-if="loading" class="article-state mono">// 正在加载文章...</p>
      <div v-else-if="error" class="article-state mono">
        // {{ error }}
        <button class="back-link inline" @click="goBack">返回博客</button>
      </div>

      <article v-else-if="post" class="article">
        <header class="article-header">
          <p class="article-kicker mono">
            BLOG / POST {{ String(post.id).padStart(2, '0') }}
          </p>
          <h1>{{ post.title }}</h1>
          <p v-if="post.summary" class="article-summary">{{ post.summary }}</p>
          <div class="article-meta mono">
            <span>{{ formatDate(post.created_at) }}</span>
            <span>·</span>
            <span>{{ post.views }} 次阅读</span>
          </div>
          <div class="article-tags">
            <span v-for="tag in post.tags" :key="tag" class="tag mono"
              >#{{ tag }}</span
            >
          </div>
        </header>

        <div class="article-divider" />

        <!-- eslint-disable-next-line vue/no-v-html -->
        <div class="markdown-body article-content" v-html="html" />

        <footer class="article-footer">
          <button class="back-link" @click="goBack">← 回到博客列表</button>
          <button class="back-link" @click="toTop">↑ 回到顶部</button>
        </footer>
      </article>
    </main>
  </div>
</template>

<style scoped>
.read-progress {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 120;
  height: 3px;
  background: var(--gradient-text);
  transition: width 0.1s linear;
}

.article-top {
  position: sticky;
  top: 0;
  z-index: 110;
  padding-block: 14px;
  background: var(--nav-bg);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.article-top-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.back-link,
.top-actions button,
.top-actions a {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 6px 10px;
  border-radius: 8px;
  transition: color 0.2s ease, background-color 0.2s ease;
}
.back-link:hover,
.top-actions button:hover,
.top-actions a:hover {
  color: var(--text);
  background: var(--surface-strong);
}
.back-link.inline {
  margin-left: 10px;
  color: var(--accent);
}
.top-actions {
  display: flex;
  gap: 6px;
}

.article-main {
  padding-block: 64px 100px;
}
.article {
  max-width: 800px;
  margin-inline: auto;
}
.article-state {
  padding-block: 100px;
  text-align: center;
  color: var(--text-faint);
  font-size: 14px;
}

.article-header {
  margin-bottom: 32px;
}
.article-kicker {
  font-size: 12px;
  letter-spacing: 0.16em;
  color: var(--accent);
  margin-bottom: 14px;
}
.article-header h1 {
  font-size: clamp(28px, 4.5vw, 42px);
  line-height: 1.35;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.article-summary {
  margin-top: 18px;
  font-size: 17px;
  line-height: 1.8;
  color: var(--text-secondary);
}
.article-meta {
  display: flex;
  gap: 8px;
  margin-top: 22px;
  font-size: 12.5px;
  color: var(--text-faint);
}
.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.article-tags .tag {
  font-size: 12px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 999px;
  padding: 3px 11px;
}
.article-divider {
  height: 1px;
  margin-bottom: 38px;
  background: linear-gradient(
    90deg,
    var(--accent),
    var(--border) 40%,
    transparent
  );
}

.article-content {
  font-size: 16.5px;
  line-height: 1.95;
}
.article-content :deep(h2) {
  margin-top: 2em;
}
.article-content :deep(pre) {
  font-size: 14px;
  line-height: 1.75;
}

.article-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 64px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

@media (max-width: 620px) {
  .article-main {
    padding-block: 40px 70px;
  }
  .article-content {
    font-size: 15.5px;
  }
}
</style>
