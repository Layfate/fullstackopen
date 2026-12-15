const express = require('express')
const Person = require('../models/person')

const router = express.Router()

const readPerson = (request, response, next) => {
  const { name, number } = request.body ?? {}

  if (typeof name !== 'string' || !name.trim()) {
    return response.status(400).json({ error: 'Name is required.' })
  }

  if (typeof number !== 'string' || !number.trim()) {
    return response.status(400).json({ error: 'Phone number is required.' })
  }

  request.person = { name, number }
  next()
}

const notFound = (response) => response.status(404).json({ error: 'Person not found.' })

router.get('/', async (_request, response) => {
  response.json(await Person.find().sort({ name: 1 }))
})

router.get('/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)
  return person ? response.json(person) : notFound(response)
})

router.post('/', readPerson, async (request, response) => {
  const person = await Person.create(request.person)
  response.location(`/api/persons/${person.id}`).status(201).json(person)
})

router.put('/:id', readPerson, async (request, response) => {
  const person = await Person.findByIdAndUpdate(request.params.id, request.person, {
    returnDocument: 'after',
    runValidators: true,
  })

  return person ? response.json(person) : notFound(response)
})

router.delete('/:id', async (request, response) => {
  const person = await Person.findByIdAndDelete(request.params.id)
  return person ? response.status(204).end() : notFound(response)
})

module.exports = router
