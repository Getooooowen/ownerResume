import './env.js'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { getPool, initDb } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const port = Number(process.env.PORT || 3001)
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'

const app = express()
app.use(express.json({ limit: '4mb' }))

/* ---------------- 工具函数 ---------------- */

const POST_FIELDS =
  'id, title, summary, content, tags, status, is_delete, views, created_at, updated_at'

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

/* ---------------- 管理端 token（内存态，重启即失效） ---------------- */

const tokens = new Map()
const TOKEN_TTL = 12 * 60 * 60 * 1000

function safeEqual (a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
}

function requireAdmin (req, res, next) {
  const token = String(req.headers.authorization || '').replace(
    /^Bearer\s+/i,
    ''
  )
  const expiresAt = tokens.get(token)
  if (!expiresAt) return res.status(401).json({ message: '请先登录管理后台' })
  if (expiresAt < Date.now()) {
    tokens.delete(token)
    return res.status(401).json({ message: '登录已过期，请重新登录' })
  }
  next()
}

/* ---------------- 公开接口 ---------------- */

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.get('/api/posts', async (_req, res, next) => {
  try {
    const [rows] = await getPool().query(
      `SELECT id, title, summary, tags, views, created_at, updated_at
       FROM blog_posts WHERE status = 1 AND is_delete = 0
       ORDER BY created_at DESC, id DESC`
    )
    res.json({ posts: rows.map(formatPost) })
  } catch (err) {
    next(err)
  }
})

app.get('/api/posts/:id', async (req, res, next) => {
  try {
    const [rows] = await getPool().query(
      `SELECT ${POST_FIELDS} FROM blog_posts WHERE id = ? AND status = 1 AND is_delete = 0`,
      [req.params.id]
    )
    if (!rows.length)
      return res.status(404).json({ message: '文章不存在或未发布' })
    await getPool().query(
      'UPDATE blog_posts SET views = views + 1 WHERE id = ?',
      [req.params.id]
    )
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
  const token = crypto.randomBytes(32).toString('hex')
  tokens.set(token, Date.now() + TOKEN_TTL)
  res.json({ token, expiresIn: TOKEN_TTL })
})

app.get('/api/admin/posts', requireAdmin, async (_req, res, next) => {
  try {
    const [rows] = await getPool().query(
      `SELECT ${POST_FIELDS} FROM blog_posts
       ORDER BY created_at DESC, id DESC`
    )
    res.json({ posts: rows.map(formatPost) })
  } catch (err) {
    next(err)
  }
})

app.post('/api/admin/posts', requireAdmin, async (req, res, next) => {
  const { error, data } = validatePost(req.body)
  if (error) return res.status(400).json({ message: error })
  try {
    const [result] = await getPool().query(
      'INSERT INTO blog_posts (title, summary, content, tags, status) VALUES (?, ?, ?, ?, ?)',
      [data.title, data.summary, data.content, data.tags, data.status]
    )
    const [rows] = await getPool().query(
      `SELECT ${POST_FIELDS} FROM blog_posts WHERE id = ?`,
      [result.insertId]
    )
    res.status(201).json({ post: formatPost(rows[0]) })
  } catch (err) {
    next(err)
  }
})

app.put('/api/admin/posts/:id', requireAdmin, async (req, res, next) => {
  const { error, data } = validatePost(req.body)
  if (error) return res.status(400).json({ message: error })
  try {
    const [result] = await getPool().query(
      `UPDATE blog_posts SET title = ?, summary = ?, content = ?, tags = ?, status = ?
       WHERE id = ? AND is_delete = 0`,
      [
        data.title,
        data.summary,
        data.content,
        data.tags,
        data.status,
        req.params.id
      ]
    )
    if (!result.affectedRows)
      return res.status(404).json({ message: '文章不存在' })
    const [rows] = await getPool().query(
      `SELECT ${POST_FIELDS} FROM blog_posts WHERE id = ?`,
      [req.params.id]
    )
    res.json({ post: formatPost(rows[0]) })
  } catch (err) {
    next(err)
  }
})

app.delete('/api/admin/posts/:id', requireAdmin, async (req, res, next) => {
  try {
    // 软删除：只标记 is_delete，不物理删除数据
    const [result] = await getPool().query(
      'UPDATE blog_posts SET is_delete = 1 WHERE id = ? AND is_delete = 0',
      [req.params.id]
    )
    if (!result.affectedRows)
      return res.status(404).json({ message: '文章不存在或已删除' })
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

/* ---------------- 静态资源（生产环境由本服务托管） ---------------- */

app.use(express.static(distDir))
app.use((req, res, next) => {
  if (req.method !== 'GET') return next()
  if (req.path.startsWith('/api/'))
    return res.status(404).json({ message: '接口不存在' })
  res.sendFile(path.join(distDir, 'index.html'), err => {
    if (err) next()
  })
})

app.use((err, _req, res, _next) => {
  console.error('[api error]', err)
  res.status(500).json({ message: '服务器内部错误' })
})

initDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`博客 API 已启动: http://localhost:${port}`)
      console.log(`管理后台: http://localhost:${port}/admin.html`)
    })
  })
  .catch(err => {
    console.error('数据库初始化失败:', err)
    process.exit(1)
  })
