import './env.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import app from './app.js'
import { initDb } from './db.js'

/**
 * 本地 / 自托管入口：Express 常驻进程，同时托管 dist 静态资源。
 * Vercel 部署走 api/[...path].js，不经过这个文件。
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')
const port = Number(process.env.PORT || 3001)

app.use(express.static(distDir))
app.use((req, res, next) => {
  if (req.method !== 'GET') return next()
  if (req.path.startsWith('/api/'))
    return res.status(404).json({ message: '接口不存在' })
  res.sendFile(path.join(distDir, 'index.html'), err => {
    if (err) next()
  })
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
