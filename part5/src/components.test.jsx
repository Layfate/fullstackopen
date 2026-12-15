import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BlogDetails, ClassicBlog } from './Blog'
import { BlogForm } from './forms'

const owner = { username: 'ada', name: 'Ada' }
const blog = {
  id: 'b1',
  title: 'Readable tests',
  author: 'Grace',
  url: 'https://example.com/readable-tests',
  likes: 2,
  user: owner,
}

describe('the classic blog row', () => {
  it('starts with only the title and author', () => {
    render(<ClassicBlog blog={blog} user={owner} />)
    expect(screen.getByRole('heading')).toHaveTextContent('Readable tests by Grace')
    expect(screen.queryByText(blog.url)).not.toBeInTheDocument()
    expect(screen.queryByText('2 likes')).not.toBeInTheDocument()
  })

  it('reveals the URL and likes, then can hide them again', async () => {
    const user = userEvent.setup()
    render(<ClassicBlog blog={blog} user={owner} />)
    await user.click(screen.getByRole('button', { name: 'View' }))
    expect(screen.getByRole('link', { name: blog.url })).toHaveAttribute('href', blog.url)
    expect(screen.getByText('2 likes')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Hide' }))
    expect(screen.queryByText('2 likes')).not.toBeInTheDocument()
  })

  it('calls the like handler for each click', async () => {
    const user = userEvent.setup()
    const onLike = vi.fn()
    render(<ClassicBlog blog={blog} user={owner} onLike={onLike} />)
    await user.click(screen.getByRole('button', { name: 'View' }))
    const like = screen.getByRole('button', { name: 'Like' })
    await user.click(like)
    await user.click(like)
    expect(onLike).toHaveBeenCalledTimes(2)
    expect(onLike).toHaveBeenLastCalledWith(blog)
  })
})

describe('the routed blog details', () => {
  it('shows information publicly and reserves actions for users', () => {
    render(<BlogDetails blog={blog} />)
    expect(screen.getByText('2 likes')).toBeVisible()
    expect(screen.getByText('Added by Ada')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('offers only liking to a signed-in visitor', () => {
    render(<BlogDetails blog={blog} user={{ username: 'grace' }} />)
    expect(screen.getByRole('button', { name: 'Like' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  })

  it('offers liking and deleting to the creator', () => {
    render(<BlogDetails blog={blog} user={owner} />)
    expect(screen.getByRole('button', { name: 'Like' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeVisible()
  })
})

it('submits the title, author and URL from the form', async () => {
  const user = userEvent.setup()
  const onCreate = vi.fn().mockResolvedValue(true)
  render(<BlogForm onCreate={onCreate} />)
  await user.type(screen.getByLabelText('Title'), blog.title)
  await user.type(screen.getByLabelText('Author'), blog.author)
  await user.type(screen.getByLabelText('URL'), blog.url)
  await user.click(screen.getByRole('button', { name: 'Save blog' }))
  expect(onCreate).toHaveBeenCalledExactlyOnceWith({
    title: blog.title,
    author: blog.author,
    url: blog.url,
  })
})
