import app from '../../server/app.js'

/**
 * 覆盖 /api/admin/* 二级路径（如 /api/admin/login）。
 * Vercel 对 api/[...path].js 只匹配单层，需要显式补一层 catch-all。
 */
export default function handler(req, res) {
  return app(req, res)
}
