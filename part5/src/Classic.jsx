import { useState } from 'react'
import { ClassicBlog } from './Blog'
import { BlogForm, LoginForm } from './forms'
import { Button, Panel } from './styles'

export default function Classic({ model }) {
  const [creating, setCreating] = useState(false)

  if (!model.user) {
    return (
      <Panel>
        <h1>Log in</h1>
        <LoginForm onLogin={model.login} />
      </Panel>
    )
  }

  async function create(fields) {
    const saved = await model.create(fields)
    if (saved) setCreating(false)
    return saved
  }

  function logout() {
    setCreating(false)
    model.logout()
  }

  return (
    <>
      <h1>Blogs</h1>
      <p>Signed in as {model.user.name || model.user.username}</p>
      <Button onClick={logout}>Log out</Button>
      <Panel>
        {creating ? (
          <>
            <h2>New blog</h2>
            <BlogForm onCreate={create} />
            <Button onClick={() => setCreating(false)}>Cancel</Button>
          </>
        ) : <Button onClick={() => setCreating(true)}>New blog</Button>}
      </Panel>
      {model.loading && <p>Loading blogs…</p>}
      {model.blogs.map((blog) => (
        <ClassicBlog key={blog.id} blog={blog} user={model.user}
          onLike={model.like} onDelete={model.remove} />
      ))}
    </>
  )
}
