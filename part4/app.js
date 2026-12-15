const express = require('express')
const cors = require('cors')
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const { tokenExtractor, unknownEndpoint, errorHandler } = require('./utils/middleware')

function createApp({ jwtSecret, enableTestReset = false }) {
  const app = express()
  app.disable('x-powered-by')
  app.locals.jwtSecret = jwtSecret
  app.use(cors())
  app.use(express.json())
  app.use(tokenExtractor)

  app.use('/api/blogs', blogsRouter)
  app.use('/api/users', usersRouter)
  app.use('/api/login', loginRouter)
  if (enableTestReset && process.env.NODE_ENV === 'test') {
    app.use('/api/testing', require('./controllers/testing'))
  }

  app.use(unknownEndpoint)
  app.use(errorHandler)
  return app
}

module.exports = createApp
