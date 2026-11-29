import app from '../../server/app.js'

/**
 * 覆盖 /api/posts/:id 二级路径（文章详情，阅读数 +1）。
 */
export default function handler(req, res) {
  return app(req, res)
}
