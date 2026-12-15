const path = require('node:path')
const express = require('express')
const Person = require('./models/person')
const personsRouter = require('./routes/persons')
const { requestLogger, unknownEndpoint, errorHandler } = require('./middleware')

const app = express()

app.use(express.json())

if (process.env.NODE_ENV !== 'test') {
  app.use(requestLogger)
}

app.use('/api/persons', personsRouter)

app.get('/info', async (_request, response) => {
  const receivedAt = new Date()
  const count = await Person.countDocuments()
  response.type('html').send(`<p>Phonebook has info for ${count} people.</p><p>${receivedAt}</p>`)
})

app.use(express.static(path.join(__dirname, 'dist')))
app.use(unknownEndpoint)
app.use(errorHandler)

module.exports = app
