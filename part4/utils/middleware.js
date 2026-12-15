const jwt = require('jsonwebtoken')
const { isObjectIdOrHexString } = require('mongoose')
const User = require('../models/user')

function tokenExtractor(request, _response, next) {
  const authorization = request.get('authorization')
  request.token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null
  next()
}

async function userExtractor(request, response, next) {
  if (!request.token) {
    return response.status(401).json({ error: 'bearer token required' })
  }

  const claims = jwt.verify(request.token, request.app.locals.jwtSecret, { algorithms: ['HS256'] })
  if (typeof claims.id !== 'string' || !isObjectIdOrHexString(claims.id)) {
    return response.status(401).json({ error: 'invalid token' })
  }

  request.user = await User.findById(claims.id)
  if (!request.user) {
    return response.status(401).json({ error: 'token user no longer exists' })
  }

  next()
}

function unknownEndpoint(_request, response) {
  response.status(404).json({ error: 'unknown endpoint' })
}

function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error)
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'invalid resource id' })
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  if (error.code === 11000 && error.keyPattern?.username) {
    return response.status(400).json({ error: 'username already exists' })
  }
  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: 'token expired' })
  }
  if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
    return response.status(401).json({ error: 'invalid token' })
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'invalid JSON body' })
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'request body too large' })
  }

  console.error(error)
  response.status(500).json({ error: 'internal server error' })
}

module.exports = { tokenExtractor, userExtractor, unknownEndpoint, errorHandler }
