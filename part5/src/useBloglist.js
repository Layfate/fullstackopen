import { useEffect, useRef, useState } from 'react'
import * as api from './api'

const storageKey = 'fullstackopen.bloglist.session'

function readUser() {
  try {
    const user = JSON.parse(window.localStorage.getItem(storageKey))
    return user?.token && user?.username ? user : null
  } catch {
    return null
  }
}

export default function useBloglist() {
  const [user, setUser] = useState(readUser)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)
  const pendingLikes = useRef(new Set())

  useEffect(() => {
    const controller = new AbortController()
    async function loadBlogs() {
      try {
        const initialBlogs = await api.listBlogs(controller.signal)
        if (!controller.signal.aborted) setBlogs(initialBlogs)
      } catch {
        if (!controller.signal.aborted) {
          setNotice({ kind: 'error', text: 'Could not load blogs.' })
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadBlogs()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function logout() {
    window.localStorage.removeItem(storageKey)
    setUser(null)
  }

  function reportError(error) {
    if (error.status === 401) logout()
    setNotice({ kind: 'error', text: error.message })
  }

  async function login(credentials) {
    try {
      const session = await api.signIn(credentials)
      window.localStorage.setItem(storageKey, JSON.stringify(session))
      setUser(session)
      setNotice(null)
      return true
    } catch {
      setNotice({ kind: 'error', text: 'Login failed. Check your username and password.' })
      return false
    }
  }

  async function create(fields) {
    try {
      const created = await api.addBlog(fields, user.token)
      setBlogs((current) => [...current, created])
      setNotice({ kind: 'success', text: 'Added ' + created.title + ' by ' + created.author + '.' })
      return true
    } catch (error) {
      reportError(error)
      return false
    }
  }

  async function like(blog) {
    if (pendingLikes.current.has(blog.id)) return
    pendingLikes.current.add(blog.id)
    try {
      const updated = await api.updateLikes(blog, user.token)
      setBlogs((current) => current.map((item) =>
        item.id === updated.id ? { ...item, ...updated, user: updated.user || item.user } : item,
      ))
    } catch (error) {
      reportError(error)
    } finally {
      pendingLikes.current.delete(blog.id)
    }
  }

  async function remove(blog) {
    if (!window.confirm('Remove ' + blog.title + '?')) return false
    try {
      await api.removeBlog(blog.id, user.token)
      setBlogs((current) => current.filter((item) => item.id !== blog.id))
      setNotice({ kind: 'success', text: 'Removed ' + blog.title + '.' })
      return true
    } catch (error) {
      reportError(error)
      return false
    }
  }

  const sortedBlogs = [...blogs].sort((left, right) => right.likes - left.likes)
  return { user, blogs: sortedBlogs, loading, notice, login, logout, create, like, remove }
}
