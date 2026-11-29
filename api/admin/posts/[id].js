import app from '../../../server/app.js'

/**
 * 覆盖 /api/admin/posts/:id 三级路径（PUT / DELETE / GET）。
 */
export default function handler(req, res) {
  return app(req, res)
}
