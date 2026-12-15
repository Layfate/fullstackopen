import { useState } from 'react'
import { Actions, Button, Panel } from './styles'

function BlogUrl({ url }) {
  try {
    const address = new URL(url)
    if (['http:', 'https:'].includes(address.protocol)) {
      return <a href={address.href}>{url}</a>
    }
  } catch {
    // An older blog can contain a plain-text URL.
  }
  return url
}

export function BlogDetails({ blog, user, onLike, onDelete }) {
  const isOwner = Boolean(user && blog.user?.username === user.username)

  return (
    <>
      <p><BlogUrl url={blog.url} /></p>
      <p>Added by {blog.user?.name || blog.user?.username || 'Unknown user'}</p>
      <Actions>
        <span>{blog.likes} {blog.likes === 1 ? 'like' : 'likes'}</span>
        {user && <Button onClick={() => onLike(blog)}>Like</Button>}
        {isOwner && <Button onClick={() => onDelete(blog)}>Delete</Button>}
      </Actions>
    </>
  )
}

export function ClassicBlog({ blog, user, onLike, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <Panel as="article">
      <h2>{blog.title} <small>by {blog.author}</small></h2>
      <Button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Hide' : 'View'}
      </Button>
      {expanded && <BlogDetails blog={blog} user={user} onLike={onLike} onDelete={onDelete} />}
    </Panel>
  )
}
