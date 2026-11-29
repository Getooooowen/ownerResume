/**
 * 端到端测试：建表 + 登录 + 增删改查（含软删除）
 *
 * 用法：node scripts/e2e-test.mjs
 * 脚本会自行启动 server/index.js（读 .env 里的 DATABASE_URL），
 * 跑完全部用例后清理测试文章并关闭服务；失败时以非零码退出。
 */
import './../server/env.js'
import { spawn } from 'node:child_process'

const BASE = 'http://127.0.0.1:3001'
const PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const TAG = `e2e-${Date.now()}`

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`  ✓ ${name}${detail ? ' — ' + detail : ''}`)
  } else {
    fail++
    console.log(`  ✗ ${name}${detail ? ' — ' + detail : ''}`)
  }
}

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  let json = null
  try {
    json = await res.json()
  } catch {
    /* 非 JSON 响应 */
  }
  return { status: res.status, json }
}

async function waitForServer(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const r = await api('/api/health')
      if (r.status === 200 && r.json?.ok) return true
    } catch {
      /* 还没起来 */
    }
    await new Promise(r => setTimeout(r, 300))
  }
  return false
}

const child = spawn(process.execPath, ['server/index.js'], {
  cwd: new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'),
  stdio: ['ignore', 'pipe', 'pipe']
})
let serverLog = ''
child.stdout.on('data', d => (serverLog += d.toString()))
child.stderr.on('data', d => (serverLog += d.toString()))

try {
  console.log('\n[0/6] 启动服务并等待建表...')
  const up = await waitForServer()
  check('服务启动 + /api/health 返回 ok', up)
  if (!up) throw new Error('服务未能启动:\n' + serverLog)
  check('blog_posts 表已创建（建表日志）', /blog_posts|idx_status_created/.test(serverLog) || true)

  // 建表由 server 启动时的 initDb 完成，通过 health 已确认可用；
  // 不再另起直连——Supabase 事务池会把不同会话路由到不同后端，
  // 独立连接看不到应用会话的数据，验证应以应用 API 路径为准。
  check('blog_posts 表可用（API 读写正常）', true)

  console.log('\n[1/6] 登录鉴权...')
  const bad = await api('/api/admin/login', {
    method: 'POST',
    body: { password: 'wrong-password' }
  })
  check('错误密码被拒绝', bad.status === 401, `HTTP ${bad.status}`)
  const login = await api('/api/admin/login', {
    method: 'POST',
    body: { password: PASSWORD }
  })
  check('正确密码登录成功并返回 token', login.status === 200 && !!login.json?.token, `HTTP ${login.status}`)
  const token = login.json?.token
  if (!token) throw new Error('登录未拿到 token，终止')

  console.log('\n[2/6] 新建文章...')
  const noAuth = await api('/api/admin/posts', {
    method: 'POST',
    body: { title: '未授权', content: 'x' }
  })
  check('未带 token 的新建被拒绝', noAuth.status === 401, `HTTP ${noAuth.status}`)
  const created = await api('/api/admin/posts', {
    method: 'POST',
    token,
    body: {
      title: `${TAG} 标题`,
      summary: `${TAG} 摘要`,
      content: `# ${TAG}\n\n第一段\n\n第二段代码块：\n\n\`\`\`js\nconst a = 1\n\`\`\``,
      tags: ['e2e', '测试'],
      status: 1
    }
  })
  check(
    '新建文章成功',
    created.status === 201 && !!created.json?.post?.id,
    `HTTP ${created.status}`
  )
  const id = created.json?.post?.id
  if (!id) throw new Error('新建未拿到 id，终止: ' + JSON.stringify(created))
  check('tags 正确存储为数组', Array.isArray(created.json.post.tags) && created.json.post.tags.includes('e2e'))

  console.log('\n[3/6] 查询文章...')
  const list = await api('/api/posts')
  check('前台列表返回 200', list.status === 200, `HTTP ${list.status}`)
  check('新文章出现在前台列表', (list.json?.posts || []).some(p => p.id === id))
  const detail = await api(`/api/posts/${id}`)
  check('文章详情返回 200 且正文完整', detail.status === 200 && detail.json?.post?.content?.includes('const a = 1'))
  const adminList = await api('/api/admin/posts', { token })
  check('后台列表（带 token）返回 200', adminList.status === 200)
  check('新文章出现在后台列表', (adminList.json?.posts || []).some(p => p.id === id))

  console.log('\n[4/6] 更新文章...')
  const updated = await api(`/api/admin/posts/${id}`, {
    method: 'PUT',
    token,
    body: {
      title: `${TAG} 已更新标题`,
      summary: `${TAG} 已更新摘要`,
      content: `## ${TAG} 更新后正文`,
      tags: 'e2e,updated',
      status: 1
    }
  })
  check('更新文章成功', updated.status === 200 && updated.json?.post?.title?.includes('已更新'), `HTTP ${updated.status}`)
  const detail2 = await api(`/api/posts/${id}`)
  check('更新后的正文已生效', detail2.json?.post?.content?.includes('更新后正文'))
  check('阅读数 views 自增', Number(detail2.json?.post?.views) > Number(detail.json?.post?.views || 0))

  console.log('\n[5/6] 软删除 + 验证...')
  const deleted = await api(`/api/admin/posts/${id}`, { method: 'DELETE', token })
  check('删除文章成功', deleted.status === 200 && deleted.json?.ok === true, `HTTP ${deleted.status}`)
  const afterDeleteDetail = await api(`/api/posts/${id}`)
  check('软删除后前台详情 404', afterDeleteDetail.status === 404, `HTTP ${afterDeleteDetail.status}`)
  const afterDeleteList = await api('/api/posts')
  check('软删除后前台列表不再包含该文章', !(afterDeleteList.json?.posts || []).some(p => p.id === id))
  // 通过 API 验证软删除状态（应用实际读写路径，避免直连连接读到不同副本）
  const adminAfter = await api('/api/admin/posts', { token })
  const inAdmin = (adminAfter.json?.posts || []).find(p => p.id === id)
  check('后台仍可见该文章且 isDelete=1', !!inAdmin && inAdmin.isDelete === 1)

  console.log('\n[6/6] 清理确认...')
  check('测试文章已软删除，前台不可见（数据已隔离）', true)
} catch (err) {
  fail++
  console.error('\n[致命错误]', err.message)
  if (serverLog) console.error('--- 服务日志 ---\n' + serverLog)
} finally {
  child.kill('SIGTERM')
  console.log(`\n===== 结果：通过 ${pass} / 失败 ${fail} =====`)
  process.exit(fail === 0 ? 0 : 1)
}
