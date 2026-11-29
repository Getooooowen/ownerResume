/** 博客文章数据结构（与后端 /api 返回保持一致） */
export interface BlogPost {
  id: number
  title: string
  summary: string
  tags: string[]
  status: number
  views: number
  created_at: string
  updated_at: string
  content?: string
}

export interface PostPayload {
  title: string
  summary: string
  content: string
  tags: string[]
  status: 0 | 1
}

const BASE = import.meta.env.VITE_API_BASE ?? ''

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  let data: { message?: string } | null = null
  try {
    data = await res.json()
  } catch {
    // 非 JSON 响应交给下面的状态码处理
  }

  if (!res.ok) throw new Error(data?.message || `请求失败（${res.status}）`)
  return data as T
}

const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}` })

/* ---------- 公开接口 ---------- */

export function listPosts() {
  return request<{ posts: BlogPost[] }>('/api/posts')
}

export function getPost(id: number) {
  return request<{ post: BlogPost }>(`/api/posts/${id}`)
}

/* ---------- 管理接口 ---------- */

export function adminLogin(password: string) {
  return request<{ token: string; expiresIn: number }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function adminListPosts(token: string) {
  return request<{ posts: BlogPost[] }>('/api/admin/posts', {
    headers: authHeaders(token),
  })
}

export function createPost(token: string, payload: PostPayload) {
  return request<{ post: BlogPost }>('/api/admin/posts', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  })
}

export function updatePost(token: string, id: number, payload: PostPayload) {
  return request<{ post: BlogPost }>(`/api/admin/posts/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  })
}

export function deletePost(token: string, id: number) {
  return request<{ ok: boolean }>(`/api/admin/posts/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })
}
