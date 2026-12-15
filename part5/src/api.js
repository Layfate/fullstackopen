async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', 'Bearer ' + token)

  const response = await fetch('/api' + path, {
    method,
    headers,
    signal,
    body: JSON.stringify(body),
  })
  if (response.status === 204) return
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.error || 'Request failed (' + response.status + ')')
    error.status = response.status
    throw error
  }
  return data
}

export const signIn = (credentials) =>
  request('/login', { method: 'POST', body: credentials })

export const listBlogs = (signal) =>
  request('/blogs', { signal })

export const addBlog = (blog, token) =>
  request('/blogs', { method: 'POST', body: blog, token })

export const updateLikes = (blog, token) =>
  request('/blogs/' + encodeURIComponent(blog.id), {
    method: 'PUT',
    token,
    body: { likes: blog.likes + 1 },
  })

export const removeBlog = (id, token) =>
  request('/blogs/' + encodeURIComponent(id), { method: 'DELETE', token })
