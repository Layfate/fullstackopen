const { Router } = require('express')
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

const blogsRouter = Router()
const publicUserFields = 'username name'

const validLikes = (likes) => Number.isSafeInteger(likes) && likes >= 0

blogsRouter.get('/', async (_request, response) => {
  const blogs = await Blog.find().populate('user', publicUserFields)
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes = 0 } = request.body ?? {}
  if (typeof title !== 'string' || !title.trim() || typeof url !== 'string' || !url.trim()) {
    return response.status(400).json({ error: 'title and url are required' })
  }
  if (author !== undefined && typeof author !== 'string') {
    return response.status(400).json({ error: 'author must be a string' })
  }
  if (!validLikes(likes)) {
    return response.status(400).json({ error: 'likes must be a non-negative integer' })
  }

  const blog = await Blog.create({ title, author, url, likes, user: request.user.id })
  await blog.populate('user', publicUserFields)
  response.status(201).json(blog)
})

blogsRouter.put('/:id', userExtractor, async (request, response) => {
  const { likes } = request.body ?? {}
  if (!validLikes(likes)) {
    return response.status(400).json({ error: 'likes must be a non-negative integer' })
  }

  const blog = await Blog.findByIdAndUpdate(
    request.params.id,
    { $set: { likes } },
    { returnDocument: 'after', runValidators: true },
  ).populate('user', publicUserFields)

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }
  response.json(blog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const filter = { _id: request.params.id }
  const deleted = await Blog.findOneAndDelete({ ...filter, user: request.user.id })
  if (deleted) {
    return response.status(204).end()
  }

  const exists = await Blog.exists(filter)
  if (exists) {
    return response.status(403).json({ error: 'only the creator can delete this blog' })
  }
  response.status(404).json({ error: 'blog not found' })
})

module.exports = blogsRouter
