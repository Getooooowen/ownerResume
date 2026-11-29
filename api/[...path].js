import app from '../server/app.js'

/**
 * Vercel Serverless Function 入口。
 * 捕获所有 /api/* 请求，交给 Express app 处理。
 * Express app 本身即 (req, res) handler，可直接作为函数导出。
 */
export default function handler(req, res) {
  return app(req, res)
}
