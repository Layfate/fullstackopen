import { useState } from 'react'
import { Button, Form } from './styles'

export function LoginForm({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    try {
      await onLogin({ username: username.trim(), password })
    } finally {
      setPending(false)
    }
  }

  return (
    <Form onSubmit={submit}>
      <label>
        Username
        <input value={username} autoComplete="username" required
          onChange={(event) => setUsername(event.target.value)} />
      </label>
      <label>
        Password
        <input value={password} type="password" autoComplete="current-password" required
          onChange={(event) => setPassword(event.target.value)} />
      </label>
      <Button type="submit" disabled={pending}>Log in</Button>
    </Form>
  )
}

const emptyBlog = { title: '', author: '', url: '' }

export function BlogForm({ onCreate }) {
  const [fields, setFields] = useState(emptyBlog)
  const [pending, setPending] = useState(false)

  function change(event) {
    const { name, value } = event.target
    setFields({ ...fields, [name]: value })
  }

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    try {
      const saved = await onCreate({
        title: fields.title.trim(),
        author: fields.author.trim(),
        url: fields.url.trim(),
      })
      if (saved) setFields(emptyBlog)
    } finally {
      setPending(false)
    }
  }

  return (
    <Form onSubmit={submit}>
      <label>Title<input name="title" value={fields.title} onChange={change} required /></label>
      <label>Author<input name="author" value={fields.author} onChange={change} required /></label>
      <label>URL<input name="url" type="url" value={fields.url} onChange={change} required /></label>
      <Button type="submit" disabled={pending}>Save blog</Button>
    </Form>
  )
}
