import './env.js'
import crypto from 'node:crypto'
import express from 'express'
import { getSql, initDb } from './db.js'

const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
const TOKEN_TTL = 12 * 60 * 60 * 1000
// 无状态 token 的签名密钥：优先用独立配置，否则回退到后台密码
const tokenSecret =
  process.env.TOKEN_SECRET || `${adminPassword}::owner-resume-token`

const app = express()
app.use(express.json({ limit: '4mb' }))

/* ---------------- 工具函数 ---------------- */

function formatPost (row) {
  if (!row) return null
  return {
    ...row,
    status: Number(row.status),
    isDelete: Number(row.is_delete),
    views: Number(row.views),
    tags: row.tags ? String(row.tags).split(',').filter(Boolean) : []
  }
}

function validatePost (body) {
  const title = String(body?.title ?? '').trim()
  const content = String(body?.content ?? '').trim()
  if (!title) return { error: '标题不能为空' }
  if (title.length > 200) return { error: '标题不能超过 200 字' }
  if (!content) return { error: '正文不能为空' }
  if (content.length > 500000) return { error: '正文内容过大' }

  const summary = String(body.summary ?? '')
    .trim()
    .slice(0, 500)
  const rawTags = Array.isArray(body.tags)
    ? body.tags
    : String(body.tags ?? '').split(/[,，\s]+/)
  const tags = rawTags
    .map(tag => String(tag).trim())
    .filter(Boolean)
    .slice(0, 8)
    .join(',')

  const status =
    body.status === 0 || body.status === '0' || body.status === false ? 0 : 1
  return { data: { title, summary, content, tags, status } }
}

/* ---------------- 无状态 token ---------------- */

function safeEqual (a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
}

/** 生成自包含 token：base64url(payload).signature，任何实例都能独立校验 */
function createToken () {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + TOKEN_TTL })
  ).toString('base64url')
  const signature = crypto
    .createHmac('sha256', tokenSecret)
    .update(payload)
    .digest('base64url')
  return `${payload}.${signature}`
}

/** 校验签名与过期时间，不依赖内存状态 */
function verifyToken (token) {
  const parts = String(token || '').split('.')
  if (parts.length !== 2) return false
  const [payload, signature] = parts
  const expected = crypto
    .createHmac('sha256', tokenSecret)
    .update(payload)
    .digest('base64url')
  if (!safeEqual(signature, expected)) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof data.exp === 'number' && data.exp > Date.now()
  } catch {
    return false
  }
}

function requireAdmin (req, res, next) {
  const token = String(req.headers.authorization || '').replace(
    /^Bearer\s+/i,
    ''
  )
  if (!verifyToken(token))
    return res.status(401).json({ message: '登录已失效，请重新登录' })
  next()
}

/* ---------------- 数据库初始化（冷启动懒加载） ---------------- */

let dbReady = null
function ensureDb () {
  if (!dbReady) {
    dbReady = initDb().catch(err => {
      dbReady = null // 失败后允许下次重试
      throw err
    })
  }
  return dbReady
}

/* ---------------- 公开接口 ---------------- */

// 健康检查必须放在数据库中间件之前：它只证明进程存活，不应被数据库初始化阻塞，
// 否则冷启动或数据库抖动时健康检查会跟着超时，误导监控。
app.get('/api/health', (_req, res) => res.json({ ok: true }))

// 每个请求进来前确保数据库连接池已就绪（幂等，仅首次真正初始化）
app.use(async (_req, _res, next) => {
  try {
    await ensureDb()
    next()
  } catch (err) {
    next(err)
  }
})

app.get('/api/posts', async (_req, res, next) => {
  try {
    const rows = await getSql()`
      SELECT id, title, summary, tags, status, is_delete, views, created_at, updated_at
      FROM blog_posts WHERE status = 1 AND is_delete = 0
      ORDER BY created_at DESC, id DESC
    `
    res.json({ posts: rows.map(formatPost) })
  } catch (err) {
    next(err)
  }
})

app.get('/api/posts/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id))
      return res.status(404).json({ message: '文章不存在或未发布' })
    const rows = await getSql()`
      SELECT id, title, summary, content, tags, status, is_delete, views, created_at, updated_at
      FROM blog_posts WHERE id = ${id} AND status = 1 AND is_delete = 0
    `
    if (!rows.length)
      return res.status(404).json({ message: '文章不存在或未发布' })
    await getSql()`UPDATE blog_posts SET views = views + 1 WHERE id = ${id}`
    res.json({ post: formatPost(rows[0]) })
  } catch (err) {
    next(err)
  }
})

/* ---------------- 管理端接口 ---------------- */

app.post('/api/admin/login', (req, res) => {
  if (!safeEqual(req.body?.password ?? '', adminPassword)) {
    return res.status(401).json({ message: '密码不正确' })
  }
  res.json({ token: createToken(), expiresIn: TOKEN_TTL })
})

app.get('/api/admin/posts', requireAdmin, async (_req, res, next) => {
  try {
    const rows = await getSql()`
      SELECT id, title, summary, content, tags, status, is_delete, views, created_at, updated_at
      FROM blog_posts
      ORDER BY created_at DESC, id DESC
    `
    res.json({ posts: rows.map(formatPost) })
  } catch (err) {
    next(err)
  }
})

app.post('/api/admin/posts', requireAdmin, async (req, res, next) => {
  const { error, data } = validatePost(req.body)
  if (error) return res.status(400).json({ message: error })
  try {
    const rows = await getSql()`
      INSERT INTO blog_posts (title, summary, content, tags, status)
      VALUES (${data.title}, ${data.summary}, ${data.content}, ${data.tags}, ${data.status})
      RETURNING id, title, summary, content, tags, status, is_delete, views, created_at, updated_at
    `
    res.status(201).json({ post: formatPost(rows[0]) })
  } catch (err) {
    next(err)
  }
})

app.put('/api/admin/posts/:id', requireAdmin, async (req, res, next) => {
  const { error, data } = validatePost(req.body)
  if (error) return res.status(400).json({ message: error })
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id))
      return res.status(404).json({ message: '文章不存在' })
    // Postgres 无 ON UPDATE CURRENT_TIMESTAMP，updated_at 在应用层维护
    const result = await getSql()`
      UPDATE blog_posts SET
        title = ${data.title}, summary = ${data.summary}, content = ${data.content},
        tags = ${data.tags}, status = ${data.status}, updated_at = NOW()
      WHERE id = ${id} AND is_delete = 0
    `
    if (!result.count)
      return res.status(404).json({ message: '文章不存在' })
    const rows = await getSql()`
      SELECT id, title, summary, content, tags, status, is_delete, views, created_at, updated_at
      FROM blog_posts WHERE id = ${id}
    `
    res.json({ post: formatPost(rows[0]) })
  } catch (err) {
    next(err)
  }
})

app.delete('/api/admin/posts/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id))
      return res.status(404).json({ message: '文章不存在或已删除' })
    const result = await getSql()`
      UPDATE blog_posts SET is_delete = 1, updated_at = NOW()
      WHERE id = ${id} AND is_delete = 0
    `
    if (!result.count)
      return res.status(404).json({ message: '文章不存在或已删除' })
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

/* ---------------- 错误处理 ---------------- */

app.use((err, _req, res, _next) => {
  console.error('[api error]', err)
  res.status(500).json({ message: '服务器内部错误' })
})

export default app
