<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { getPost, listPosts, type BlogPost } from '@/api/posts'
import { plannedPosts } from '@/data/profile'
import { renderMarkdown } from '@/lib/markdown'
import { lockScroll } from '@/lib/scroll'
import SectionHeader from './SectionHeader.vue'

const posts = ref<BlogPost[]>([])
const loading = ref(true)
const apiError = ref(false)

const readerOpen = ref(false)
const readerLoading = ref(false)
const readerError = ref('')
const activePost = ref<BlogPost | null>(null)
const rendered = ref('')

const formatDate = (value: string) =>
  value ? value.slice(0, 10).replace(/-/g, '.') : ''

async function loadPosts() {
  loading.value = true
  try {
    const result = await listPosts()
    posts.value = result.posts
    apiError.value = false
  } catch {
    apiError.value = true
  } finally {
    loading.value = false
  }
}

function goToPost(id: number) {
  window.location.href = `${import.meta.env.BASE_URL}post.html?id=${id}`
}

async function openPreview(id: number) {
  readerOpen.value = true
  // Lenis 平滑滚动不受 el-dialog 自带的 body 锁影响，需要手动停掉
  lockScroll(true)
  readerLoading.value = true
  readerError.value = ''
  activePost.value = null
  rendered.value = ''

  try {
    const result = await getPost(id)
    if (!readerOpen.value) return
    activePost.value = result.post
    rendered.value = renderMarkdown(result.post.content || '')
  } catch (err) {
    if (readerOpen.value) {
      readerError.value = err instanceof Error ? err.message : '文章加载失败'
    }
  } finally {
    readerLoading.value = false
  }
}

function onDialogOpened() {
  // 让弹窗内部走原生滚动，Lenis 会跳过带这个属性的容器
  document.querySelectorAll('.reader-dialog .el-dialog__body').forEach(el => {
    el.setAttribute('data-lenis-prevent', '')
  })
}

function onDialogClosed() {
  activePost.value = null
  rendered.value = ''
  readerError.value = ''
  lockScroll(false)
}

onMounted(loadPosts)

onUnmounted(() => {
  if (readerOpen.value) lockScroll(false)
})
</script>

<template>
  <section id="blog" class="section">
    <div class="container">
      <SectionHeader
        kicker="BLOG"
        title="博客"
        desc="写作是把输入变成输出的过程——这里会记录我的技术实践与思考。"
      />

      <p v-if="loading" class="blog-note mono">// 正在加载文章...</p>

      <div v-else-if="posts.length" class="blog-grid">
        <article
          v-for="(post, i) in posts"
          :key="post.id"
          v-reveal="i * 0.07"
          class="blog-card post-card"
          role="button"
          tabindex="0"
          :aria-label="`阅读文章：${post.title}`"
          @click="goToPost(post.id)"
          @keydown.enter="goToPost(post.id)"
        >
          <div class="blog-card-head">
            <span class="status mono">{{ formatDate(post.created_at) }}</span>
            <span class="blog-no mono"
              >POST / {{ String(i + 1).padStart(2, '0') }}</span
            >
          </div>
          <h3 class="blog-title">{{ post.title }}</h3>
          <p class="blog-desc">
            {{
              post.summary ||
              post.content?.replace(/[#*`>\-[\]]/g, '').slice(0, 88)
            }}
          </p>
          <div class="post-meta">
            <span v-for="tag in post.tags" :key="tag" class="tag mono"
              >#{{ tag }}</span
            >
            <span class="views mono">{{ post.views }} 次阅读</span>
            <button class="preview-btn mono" @click.stop="openPreview(post.id)">
              快速预览
            </button>
          </div>
        </article>
      </div>

      <template v-else>
        <div class="blog-grid">
          <article
            v-for="(post, i) in plannedPosts"
            :key="post.title"
            v-reveal="i * 0.08"
            class="blog-card"
          >
            <div class="blog-card-head">
              <span class="status mono">{{ post.eta }}</span>
              <span class="blog-no mono"
                >POST / {{ String(i + 1).padStart(2, '0') }}</span
              >
            </div>
            <h3 class="blog-title">{{ post.title }}</h3>
            <p class="blog-desc">{{ post.desc }}</p>
          </article>
        </div>
        <p class="blog-note mono">
          {{
            apiError
              ? '// 博客服务暂未连接，以上为写作计划'
              : '// 还没有发布文章，先立个 flag'
          }}
        </p>
      </template>
    </div>

    <el-dialog
      v-model="readerOpen"
      class="reader-dialog"
      modal-class="reader-overlay"
      width="760px"
      align-center
      :lock-scroll="false"
      @opened="onDialogOpened"
      @closed="onDialogClosed"
    >
      <template #header>
        <div class="reader-dialog-header">
          <p class="reader-date mono">
            {{
              activePost
                ? `${formatDate(activePost.created_at)} · ${
                    activePost.views
                  } 次阅读`
                : 'ARTICLE'
            }}
          </p>
          <h3 class="reader-title">{{ activePost?.title || '文章阅读' }}</h3>
        </div>
      </template>

      <p v-if="readerLoading" class="reader-loading mono">// 正在加载正文...</p>
      <p v-else-if="readerError" class="reader-loading mono">
        // {{ readerError }}
      </p>
      <template v-else-if="activePost">
        <p v-if="activePost.summary" class="reader-summary">
          {{ activePost.summary }}
        </p>
        <div class="reader-tags">
          <span v-for="tag in activePost.tags" :key="tag" class="tag mono"
            >#{{ tag }}</span
          >
        </div>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div class="markdown-body" v-html="rendered" />
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.blog-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.blog-card {
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 26px 26px 22px;
  transition: border-color 0.35s ease, transform 0.35s var(--ease-out),
    background-color 0.35s ease;
}
.blog-card:hover {
  border-color: var(--accent);
  transform: translateY(-4px);
  background: var(--surface);
}

.post-card {
  display: flex;
  flex-direction: column;
  border-style: solid;
  border-color: var(--border);
  background: var(--surface);
  cursor: pointer;
}

.blog-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.status {
  font-size: 12px;
  color: var(--accent-3);
  border: 1px solid color-mix(in oklab, var(--accent-3) 40%, transparent);
  border-radius: 999px;
  padding: 2px 12px;
}
.blog-no {
  font-size: 11px;
  color: var(--text-faint);
  letter-spacing: 0.08em;
}

.blog-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.5;
  min-height: 51px; /* 固定占 2 行，保证卡片等高 */
  margin-bottom: 10px;
}
.blog-desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  font-size: 13.5px;
  color: var(--text-secondary);
  min-height: 71px; /* 固定占 3 行，短摘要也不会留下大块空白 */
}

.post-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 18px;
}
.tag {
  font-size: 11px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 999px;
  padding: 2px 9px;
}
.views {
  margin-left: auto;
  font-size: 11px;
  color: var(--text-faint);
}
.preview-btn {
  font-size: 11px;
  color: var(--accent);
  border: 1px solid color-mix(in oklab, var(--accent) 40%, transparent);
  border-radius: 999px;
  padding: 2px 9px;
  transition: background-color 0.2s ease;
}
.preview-btn:hover {
  background: var(--accent-soft);
}

.blog-note {
  margin-top: 34px;
  font-size: 13px;
  color: var(--text-faint);
}

@media (max-width: 900px) {
  .blog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
