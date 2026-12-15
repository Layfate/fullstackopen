const { Router } = require('express')
const Blog = require('../models/blog')
const User = require('../models/user')

const testingRouter = Router()

testingRouter.post('/reset', async (_request, response) => {
  await Promise.all([Blog.deleteMany(), User.deleteMany()])
  response.status(204).end()
})

module.exports = testingRouter
