const BASE_URL = 'http://localhost:3000'

/**
 * 统一请求封装
 * - 自动添加 Authorization header
 * - 统一处理 401 跳转登录
 * - 统一错误处理
 */
export async function request(url, options = {}) {
  const token = localStorage.getItem('token')

  const config = {
    ...options,
    headers: {
      ...(!(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers
    }
  }

  const response = await fetch(BASE_URL + url, config)

  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok) {
    // 尝试解析响应体，先用 text 读取以便同时检测 JWT 错误
    const errorText = await response.text().catch(() => '')
    let errorData = {}
    try { errorData = JSON.parse(errorText) } catch (_) { /* 非 JSON 响应，忽略 */ }

    // JWT 签名过期或不匹配：后端可能返回 500，按 401 处理
    if (errorText.includes('JWT') || errorText.includes('jwt') || errorText.includes('SignatureException')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/'
      throw new Error('登录已过期，请重新登录')
    }

    throw new Error(errorData.message || `请求失败: ${response.status}`)
  }

  return response.json()
}

/**
 * 文件上传专用（不设 Content-Type，让浏览器自动设 multipart boundary）
 */
export async function upload(url, formData) {
  const token = localStorage.getItem('token')

  const config = {
    method: 'POST',
    body: formData,
    headers: {
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    }
  }

  const response = await fetch(BASE_URL + url, config)

  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    let errorData = {}
    try { errorData = JSON.parse(errorText) } catch (_) { /* 非 JSON 响应，忽略 */ }

    if (errorText.includes('JWT') || errorText.includes('jwt') || errorText.includes('SignatureException')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/'
      throw new Error('登录已过期，请重新登录')
    }

    throw new Error(errorData.message || `上传失败: ${response.status}`)
  }

  return response.json()
}
