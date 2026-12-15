const morgan = require('morgan')

const tiny = morgan.compile(morgan.tiny)

const postBodyLogger = morgan((tokens, request, response) => {
  const summary = tiny(tokens, request, response)

  if (request.method === 'POST' && request.body !== undefined) {
    return `${summary} ${JSON.stringify(request.body)}`
  }

  return summary
})

const requestLogger = process.env.NODE_ENV === 'production'
  ? morgan('tiny')
  : postBodyLogger

const unknownEndpoint = (_request, response) => {
  response.status(404).json({ error: 'Unknown endpoint.' })
}

const errorHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must be valid JSON.' })
  }

  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' })
  }

  if (error.name === 'CastError' && error.path === '_id') {
    return response.status(400).json({ error: 'Invalid person ID.' })
  }

  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map(({ message }) => message).join(' ')
    return response.status(400).json({ error: message })
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: 'This name is already in the phonebook.' })
  }

  console.error(error)
  return response.status(500).json({ error: 'An unexpected server error occurred.' })
}

module.exports = { requestLogger, unknownEndpoint, errorHandler }
