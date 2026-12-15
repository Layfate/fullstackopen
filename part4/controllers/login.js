const { Router } = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/user')

const loginRouter = Router()

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body ?? {}
  const rejectCredentials = () => response.status(401).json({ error: 'invalid username or password' })
  if (typeof username !== 'string' || typeof password !== 'string' || bcrypt.truncates(password)) {
    return rejectCredentials()
  }

  const user = await User.findOne({ username: username.trim() }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return rejectCredentials()
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    request.app.locals.jwtSecret,
    { algorithm: 'HS256', expiresIn: '1h' },
  )
  response.json({ token, username: user.username, name: user.name })
})

module.exports = loginRouter
