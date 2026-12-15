const assert = require('node:assert/strict')
const { execFile } = require('node:child_process')
const { once } = require('node:events')
const { after, before, beforeEach, test } = require('node:test')
const { promisify } = require('node:util')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server-core')

process.env.NODE_ENV = 'test'

const app = require('../app')
const Person = require('../models/person')

const runFile = promisify(execFile)
const ada = { name: 'Ada Lovelace', number: '09-1234556' }
let mongo
let server
let origin

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await Person.init()
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = `http://127.0.0.1:${server.address().port}`
})

beforeEach(async () => {
  await Person.deleteMany({})
})

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    })
  }

  await mongoose.disconnect()
  await mongo?.stop()
})

async function request(path, method = 'GET', body) {
  return fetch(`${origin}${path}`, {
    method,
    ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
}

test('creates a contact, lists it and shows it by its MongoDB ID', async () => {
  const created = await request('/api/persons', 'POST', ada)
  assert.equal(created.status, 201)
  const person = await created.json()
  assert.match(person.id, /^[a-f\d]{24}$/)
  assert.deepEqual(person, { id: person.id, ...ada })

  const location = created.headers.get('location')
  assert.equal(location, `/api/persons/${person.id}`)
  assert.deepEqual(await (await request(location)).json(), person)
  assert.deepEqual(await (await request('/api/persons')).json(), [person])
  assert.equal(await Person.countDocuments({ name: ada.name }), 1)
})

test('updates a number and keeps the existing ID', async () => {
  const person = await Person.create(ada)
  const updated = { ...ada, number: '040-22334455' }
  const response = await request(`/api/persons/${person.id}`, 'PUT', updated)

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { id: person.id, ...updated })
  assert.equal((await Person.findById(person.id)).number, updated.number)
})

test('deletes a contact and updates the count shown at /info', async () => {
  const person = await Person.create(ada)
  assert.match(await (await request('/info')).text(), /Phonebook has info for 1 people/)

  const response = await request(`/api/persons/${person.id}`, 'DELETE')
  assert.equal(response.status, 204)
  assert.equal(await response.text(), '')
  assert.equal((await request(`/api/persons/${person.id}`)).status, 404)
  assert.equal(await Person.countDocuments(), 0)

  const info = await request('/info')
  assert.match(info.headers.get('content-type'), /text\/html/)
  assert.match(await info.text(), /Phonebook has info for 0 people.*GMT/)
})

test('rejects missing, short and malformed fields on create', async () => {
  const examples = [
    [{ number: ada.number }, /Name is required/],
    [{ name: ada.name }, /Phone number is required/],
    [{ ...ada, name: 'Al' }, /Name must be at least 3 characters/],
    [{ ...ada, number: '01-1234' }, /Phone number must be at least 8 characters/],
    [{ ...ada, number: '1234556' }, /Phone number must be at least 8 characters/],
    ...['1-22334455', '10-22-334455'].map((number) => [
      { ...ada, number },
      /prefix, a hyphen/,
    ]),
  ]

  for (const [entry, message] of examples) {
    const response = await request('/api/persons', 'POST', entry)
    assert.equal(response.status, 400)
    assert.match((await response.json()).error, message)
  }

  assert.equal(await Person.countDocuments(), 0)
})

test('validates updated data before changing the saved number', async () => {
  const person = await Person.create(ada)
  const response = await request(`/api/persons/${person.id}`, 'PUT', {
    ...ada,
    number: '10-22-334455',
  })

  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /prefix, a hyphen/)
  assert.equal((await Person.findById(person.id)).number, ada.number)
})

test('enforces unique names even for concurrent requests', async () => {
  const [first, second] = await Promise.all([
    request('/api/persons', 'POST', ada),
    request('/api/persons', 'POST', { ...ada, number: '040-22334455' }),
  ])

  assert.deepEqual([first.status, second.status].sort(), [201, 409])
  const rejected = first.status === 409 ? first : second
  assert.match((await rejected.json()).error, /already in the phonebook/)
  assert.equal(await Person.countDocuments(), 1)
})

test('distinguishes invalid IDs, absent contacts, unknown routes and invalid JSON', async () => {
  const malformedId = await request('/api/persons/invalid')
  assert.equal(malformedId.status, 400)
  assert.match((await malformedId.json()).error, /Invalid person ID/)

  const missing = await request(`/api/persons/${new mongoose.Types.ObjectId()}`)
  assert.equal(missing.status, 404)
  assert.match((await missing.json()).error, /Person not found/)

  const unknown = await request('/api/unknown')
  assert.equal(unknown.status, 404)
  assert.match((await unknown.json()).error, /Unknown endpoint/)

  const invalidJson = await fetch(`${origin}/api/persons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  })

  assert.equal(invalidJson.status, 400)
  assert.match((await invalidJson.json()).error, /valid JSON/)
})

test('lists and adds contacts through the MongoDB CLI', async () => {
  const environment = { ...process.env, MONGODB_URI: mongo.getUri() }
  const command = (args) => runFile(process.execPath, ['mongo.js', ...args], {
    cwd: `${__dirname}/..`,
    env: environment,
  })

  const added = await command([ada.name, ada.number])
  assert.equal(added.stdout.trim(), `added ${ada.name} number ${ada.number} to phonebook`)

  const listed = await command([])
  assert.match(listed.stdout, /phonebook:\r?\nAda Lovelace 09-1234556/)
  assert.equal(await Person.countDocuments(), 1)
})
