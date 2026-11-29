<script setup lang="ts">
// @ts-nocheck
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  adminListPosts,
  adminLogin,
  createPost,
  deletePost,
  updatePost,
  type BlogPost
} from '@/api/posts'
import { useTheme } from '@/composables/useTheme'
import { renderMarkdown } from '@/lib/markdown'

const baseUrl = import.meta.env.BASE_URL

const TOKEN_KEY = 'blog_admin_token'

interface FormState {
  title: string
  summary: string
  content: string
}

const token = ref(sessionStorage.getItem(TOKEN_KEY) || '')
const password = ref('')
const loginError = ref('')
const listError = ref('')
const posts = ref<BlogPost[]>([])
const loading = ref(false)
const saving = ref(false)

const form = ref<FormState>({ title: '', summary: '', content: '' })
const tagsText = ref('')
const statusText = ref('1')
const editingId = ref<number | null>(null)
const preview = ref(false)

const { theme, toggle } = useTheme()
const previewHtml = computed(() => renderMarkdown(form.value.content || ''))

const messageOf = (err: unknown) =>
  err instanceof Error ? err.message : '操作失败'
const formatDate = (value: string) =>
  value ? value.slice(0, 10).replace(/-/g, '.') : ''
const notify = (text: string, type: 'success' | 'error' = 'success') => {
  ElMessage({ message: text, type, duration: type === 'error' ? 4000 : 2500 })
}

function resetForm() {
  form.value = { title: '', summary: '', content: '' }
  tagsText.value = ''
  statusText.value = '1'
  editingId.value = null
  preview.value = false
}

async function loadPosts() {
  loading.value = true
  listError.value = ''
  try {
    const result = await adminListPosts(token.value)
    posts.value = result.posts
  } catch (err) {
    listError.value = messageOf(err)
    if (listError.value.includes('登录')) logout()
  } finally {
    loading.value = false
  }
}

async function login() {
  loginError.value = ''
  try {
    const result = await adminLogin(password.value)
    token.value = result.token
    sessionStorage.setItem(TOKEN_KEY, result.token)
    password.value = ''
    await loadPosts()
  } catch (err) {
    loginError.value = messageOf(err)
  }
}

function logout() {
  token.value = ''
  sessionStorage.removeItem(TOKEN_KEY)
  posts.value = []
  password.value = ''
  resetForm()
}

function edit(post: BlogPost) {
  editingId.value = post.id
  form.value = {
    title: post.title,
    summary: post.summary,
    content: post.content || ''
  }
  tagsText.value = post.tags.join(', ')
  statusText.value = String(post.status)
  preview.value = false
}

async function save() {
  if (!form.value.title.trim() || !form.value.content.trim()) {
    notify('标题和正文不能为空', 'error')
    return
  }

  saving.value = true
  const payload = {
    title: form.value.title.trim(),
    summary: form.value.summary.trim(),
    content: form.value.content.trim(),
    tags: tagsText.value
      .split(/[,，]/)
      .map(tag => tag.trim())
      .filter(Boolean),
    status: (statusText.value === '1' ? 1 : 0) as 0 | 1
  }

  try {
    if (editingId.value !== null) {
      await updatePost(token.value, editingId.value, payload)
      notify('文章已更新')
    } else {
      await createPost(token.value, payload)
      notify('文章已发布')
    }
    resetForm()
    await loadPosts()
  } catch (err) {
    notify(messageOf(err), 'error')
  } finally {
    saving.value = false
  }
}

async function remove(post: BlogPost) {
  try {
    await ElMessageBox.confirm(
      `确定删除《${post.title}》吗？此操作不可恢复。`,
      '删除文章',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      }
    )
  } catch {
    return
  }

  try {
    await deletePost(token.value, post.id)
    if (editingId.value === post.id) resetForm()
    notify('文章已删除')
    await loadPosts()
  } catch (err) {
    notify(messageOf(err), 'error')
  }
}

onMounted(() => {
  if (token.value) loadPosts()
})
</script>

<template>
  <div class="admin-shell">
    <header class="admin-top">
      <div class="admin-brand mono">fxx<span>/</span>blog admin</div>
      <div class="admin-top-actions">
        <a class="ghost-btn" :href="`${baseUrl}index.html`">← 返回主站</a>
        <button class="ghost-btn" @click="toggle">
          {{ theme === 'dark' ? '☀ 浅色' : '☾ 深色' }}
        </button>
        <button v-if="token" class="ghost-btn" @click="logout">退出登录</button>
      </div>
    </header>

    <main v-if="!token" class="login-wrap">
      <form class="login-card card" @submit.prevent="login">
        <p class="kicker mono">ADMIN / LOGIN</p>
        <h1>博客管理后台</h1>
        <p class="hint">输入 .env 中配置的 ADMIN_PASSWORD</p>
        <label class="field">
          <span>管理密码</span>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="请输入管理密码"
          />
        </label>
        <p v-if="loginError" class="error mono">{{ loginError }}</p>
        <button class="primary-btn" type="submit" :disabled="!password">
          登录
        </button>
      </form>
    </main>

    <main v-else class="admin-main container">
      <div class="admin-heading">
        <div>
          <p class="kicker mono">ADMIN / POSTS</p>
          <h1>文章管理</h1>
        </div>
        <button class="primary-btn" @click="resetForm">＋ 新建文章</button>
      </div>

      <div class="admin-layout">
        <aside class="post-list card">
          <div class="list-head">
            <span>全部文章</span>
            <span class="mono">{{ posts.length }}</span>
          </div>

          <p v-if="loading" class="hint">加载中...</p>
          <p v-else-if="listError" class="error mono">{{ listError }}</p>
          <p v-else-if="!posts.length" class="hint">
            还没有文章，点右上角新建。
          </p>

          <div
            v-for="post in posts"
            :key="post.id"
            class="list-item"
            :class="{ active: editingId === post.id }"
            @click="edit(post)"
          >
            <div class="item-title">{{ post.title }}</div>
            <div class="item-meta mono">
              <span
                :class="[
                  'badge',
                  post.status && !post.is_delete
                    ? 'published'
                    : post.is_delete
                    ? 'delete'
                    : 'draft'
                ]"
              >
                {{
                  post.status && !post.is_delete
                    ? '已发布'
                    : post.is_delete
                    ? '已删除'
                    : '草稿'
                }}
              </span>
              <span>{{ formatDate(post.created_at) }}</span>
            </div>
            <button
              class="del-btn"
              v-if="!post.is_delete"
              title="删除文章"
              @click.stop="remove(post)"
            >
              删除
            </button>
          </div>
        </aside>

        <section class="editor card">
          <div class="editor-head">
            <h2>{{ editingId !== null ? '编辑文章' : '新建文章' }}</h2>
            <div class="mode-switch">
              <button :class="{ on: !preview }" @click="preview = false">
                编辑
              </button>
              <button :class="{ on: preview }" @click="preview = true">
                预览
              </button>
            </div>
          </div>

          <template v-if="!preview">
            <label class="field">
              <span>标题</span>
              <input
                v-model="form.title"
                maxlength="200"
                placeholder="文章标题"
              />
            </label>
            <label class="field">
              <span>摘要</span>
              <textarea
                v-model="form.summary"
                rows="2"
                maxlength="500"
                placeholder="一句话介绍这篇文章（可选）"
              />
            </label>
            <div class="field-row">
              <label class="field">
                <span>标签（逗号分隔）</span>
                <input v-model="tagsText" placeholder="Vue, 性能优化" />
              </label>
              <label class="field">
                <span>状态</span>
                <select v-model="statusText">
                  <option value="1">立即发布</option>
                  <option value="0">存为草稿</option>
                </select>
              </label>
            </div>
            <label class="field">
              <span>正文（Markdown）</span>
              <textarea
                v-model="form.content"
                class="content-area"
                placeholder="# 标题&#10;&#10;用 Markdown 写正文，右侧可切换预览。"
              />
            </label>
          </template>

          <div v-else class="markdown-body preview-body" v-html="previewHtml" />

          <div class="editor-foot">
            <span class="hint mono"
              >支持标题、列表、代码块、表格等 Markdown 语法</span
            >
            <button class="primary-btn" :disabled="saving" @click="save">
              {{
                saving
                  ? '保存中...'
                  : editingId !== null
                  ? '保存修改'
                  : '发布文章'
              }}
            </button>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
}
.admin-top {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 6vw;
  background: var(--nav-bg);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.admin-brand {
  font-size: 16px;
  font-weight: 700;
}
.admin-brand span {
  color: var(--accent);
  margin-inline: 4px;
}
.admin-top-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.ghost-btn {
  padding: 7px 13px;
  border: 1px solid var(--border);
  border-radius: 9px;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 0.2s ease, border-color 0.2s ease,
    background-color 0.2s ease;
}
.ghost-btn:hover {
  color: var(--text);
  border-color: var(--accent);
  background: var(--surface-strong);
}

.login-wrap {
  display: grid;
  place-items: center;
  min-height: calc(100vh - 70px);
  padding: 24px;
}
.login-card {
  width: min(420px, 100%);
  padding: 36px;
}
.login-card h1 {
  font-size: 24px;
  margin: 8px 0 6px;
}

.admin-main {
  padding-block: 38px 80px;
}
.admin-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.admin-heading h1 {
  font-size: 28px;
}
.kicker {
  font-size: 12px;
  letter-spacing: 0.14em;
  color: var(--accent);
  margin-bottom: 6px;
}
.hint {
  font-size: 13px;
  color: var(--text-faint);
}
.error {
  color: #f87171;
  font-size: 13px;
}
.admin-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  align-items: start;
}
.post-list,
.editor {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
}
.list-head {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 700;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}
.list-item {
  position: relative;
  padding: 14px 62px 12px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease;
  list-style: none;
}
.list-item::before,
.list-item::after {
  display: none !important;
  content: none !important;
}
.list-item:hover {
  background: var(--surface-strong);
}
.list-item.active {
  background: var(--accent-soft);
}
.item-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
}
.item-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  font-size: 11px;
  color: var(--text-faint);
}
.badge {
  padding: 1px 8px;
  border-radius: 999px;
}
.badge.published {
  color: var(--accent);
  background: var(--accent-soft);
}
.badge.draft {
  color: var(--text-faint);
  background: rgba(148, 163, 184, 0.1);
}
.badge.delete {
  color: #f87171;
  background: rgba(248, 113, 113, 0.1);
}
.del-btn {
  position: absolute;
  top: 14px;
  right: 10px;
  font-size: 12px;
  color: var(--text-faint);
  padding: 3px 6px;
  border-radius: 6px;
}
.del-btn:hover {
  color: #f87171;
  background: var(--surface-strong);
}

.editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.editor-head h2 {
  font-size: 18px;
}
.mode-switch {
  display: flex;
  gap: 4px;
  padding: 3px;
  border-radius: 9px;
  background: var(--surface-strong);
}
.mode-switch button {
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}
.mode-switch button.on {
  color: var(--text);
  background: var(--bg-soft);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}
.field input,
.field textarea,
.field select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-soft);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}
.field input:focus,
.field textarea:focus,
.field select:focus {
  border-color: var(--accent);
}
.field textarea {
  resize: vertical;
  line-height: 1.7;
}
.content-area {
  min-height: 340px;
  font-family: var(--font-mono);
  font-size: 13px !important;
}
.field-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 14px;
}
.preview-body {
  min-height: 470px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-soft);
}
.editor-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
}

.primary-btn {
  padding: 9px 20px;
  border-radius: 9px;
  background: var(--gradient-text);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.primary-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}
.primary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .admin-layout {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 620px) {
  .admin-top {
    padding-inline: 20px;
  }
  .admin-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .field-row {
    grid-template-columns: 1fr;
  }
  .editor-foot {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
