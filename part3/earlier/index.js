const path = require('node:path')
const express = require('express')
const { requestLogger, unknownEndpoint, errorHandler } = require('../middleware')

const app = express()
const port = Number(process.env.PORT ?? 3001)

let people = [
  { id: '1', name: 'Arto Hellas', number: '040-123456' },
  { id: '2', name: 'Ada Lovelace', number: '39-44-5323523' },
  { id: '3', name: 'Dan Abramov', number: '12-43-234345' },
  { id: '4', name: 'Mary Poppendieck', number: '39-23-6423122' },
]

app.use(express.json())
app.use(requestLogger)

app.get('/api/persons', (_request, response) => {
  response.json(people)
})

app.get('/info', (_request, response) => {
  response.type('html').send(`<p>Phonebook has info for ${people.length} people.</p><p>${new Date()}</p>`)
})

app.get('/api/persons/:id', (request, response) => {
  const person = people.find(({ id }) => id === request.params.id)

  if (!person) {
    return response.status(404).json({ error: 'Person not found.' })
  }

  response.json(person)
})

app.delete('/api/persons/:id', (request, response) => {
  people = people.filter(({ id }) => id !== request.params.id)
  response.status(204).end()
})

app.post('/api/persons', (request, response) => {
  const { name, number } = request.body ?? {}

  if (typeof name !== 'string' || !name.trim() || typeof number !== 'string' || !number.trim()) {
    return response.status(400).json({ error: 'Name and number are required.' })
  }

  if (people.some((person) => person.name === name.trim())) {
    return response.status(409).json({ error: 'This name is already in the phonebook.' })
  }

  let id
  do {
    id = String(Math.floor(Math.random() * 1_000_000_000))
  } while (people.some((person) => person.id === id))

  const person = { id, name: name.trim(), number: number.trim() }
  people.push(person)
  response.location(`/api/persons/${id}`).status(201).json(person)
})

app.use(express.static(path.join(__dirname, '..', 'dist')))
app.use(unknownEndpoint)
app.use(errorHandler)

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`In-memory phonebook listening on port ${server.address().port}`)
})
