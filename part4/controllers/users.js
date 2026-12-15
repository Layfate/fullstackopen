const { Router } = require('express')
const bcrypt = require('bcryptjs')
const User = require('../models/user')

const usersRouter = Router()

usersRouter.get('/', async (_request, response) => {
  const users = await User.find().populate('blogs')
  response.json(users)
})

usersRouter.post('/', async (request, response) => {
  const { username, password, name } = request.body ?? {}
  if (typeof username !== 'string' || username.trim().length < 3) {
    return response.status(400).json({ error: 'username must be at least 3 characters' })
  }
  if (typeof password !== 'string' || password.length < 3) {
    return response.status(400).json({ error: 'password must be at least 3 characters' })
  }
  if (bcrypt.truncates(password)) {
    return response.status(400).json({ error: 'password must fit within 72 UTF-8 bytes' })
  }
  if (name !== undefined && typeof name !== 'string') {
    return response.status(400).json({ error: 'name must be a string' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await User.create({ username, name, passwordHash })
  response.status(201).json({ ...user.toJSON(), blogs: [] })
})

module.exports = usersRouter
