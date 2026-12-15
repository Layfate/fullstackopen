const assert = require('node:assert/strict')
const { after, before, beforeEach, describe, test } = require('node:test')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { Types } = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server-core')
const supertest = require('supertest')
const createApp = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const { connectDatabase, disconnectDatabase } = require('../utils/database')

process.env.NODE_ENV = 'test'

const jwtSecret = 'local integration test signing secret'
const api = supertest(createApp({ jwtSecret }))
const testApi = supertest(createApp({ jwtSecret, enableTestReset: true }))
const ownerDetails = { username: 'owner', name: 'Morgan Shah', password: 'good password' }
const readerDetails = { username: 'reader', name: 'Jesse Park', password: 'another password' }
const sampleBlogs = [
  { title: 'Reading server logs', author: 'Morgan Shah', url: 'https://example.com/logs', likes: 3 },
  { title: 'Making accessible charts', author: 'Jesse Park', url: 'https://example.com/charts', likes: 8 },
]
const newBlog = { title: 'Practical HTTP caching', author: 'Robin Park', url: 'https://example.com/cache' }

let mongo

before(async () => {
  mongo = await MongoMemoryServer.create()
  await connectDatabase(mongo.getUri())
})

beforeEach(async () => {
  await testApi.post('/api/testing/reset').expect(204)
})

after(async () => {
  try {
    await disconnectDatabase()
  } finally {
    await mongo?.stop()
  }
})

async function registerAndLogin(details) {
  const { body: user } = await api.post('/api/users').send(details).expect(201)
  const { body: session } = await api.post('/api/login')
    .send({ username: details.username, password: details.password })
    .expect(200)
  return { user, token: session.token }
}

describe('blog API', () => {
  let owner
  let token
  let seededBlogs

  beforeEach(async () => {
    ({ user: owner, token } = await registerAndLogin(ownerDetails))
    seededBlogs = await Blog.insertMany(sampleBlogs.map((blog) => ({ ...blog, user: owner.id })))
  })

  test('GET returns each blog as JSON with id and populated creator without authentication', async () => {
    const { body: blogs } = await api.get('/api/blogs').expect(200).expect('Content-Type', /json/)

    assert.equal(blogs.length, sampleBlogs.length)
    assert.deepEqual(new Set(blogs.map((blog) => blog.id)), new Set(seededBlogs.map((blog) => blog.id)))
    for (const blog of blogs) {
      assert.equal(blog._id, undefined)
      assert.equal(blog.__v, undefined)
      assert.deepEqual(blog.user, { id: owner.id, name: owner.name, username: owner.username })
    }
  })

  test('GET and PUT support earlier blogs created before ownership was introduced', async () => {
    const { insertedId } = await Blog.collection.insertOne({ ...sampleBlogs[0] })
    const { body: blogs } = await api.get('/api/blogs').expect(200)
    assert.equal(blogs.find((blog) => blog.id === insertedId.toString()).user, null)

    const { body: updated } = await api.put(`/api/blogs/${insertedId}`).auth(token, { type: 'bearer' })
      .send({ likes: 11 }).expect(200)
    assert.equal(updated.likes, 11)
    assert.equal(updated.user, null)
    await api.delete(`/api/blogs/${insertedId}`).auth(token, { type: 'bearer' }).expect(403)
  })

  test('POST persists a blog for the token owner and defaults missing likes to zero', async () => {
    const { user: reader } = await registerAndLogin(readerDetails)
    const { body: blog } = await api.post('/api/blogs').auth(token, { type: 'bearer' })
      .send({ ...newBlog, user: reader.id }).expect(201)

    assert.deepEqual(blog, {
      ...newBlog,
      id: blog.id,
      likes: 0,
      user: { id: owner.id, name: owner.name, username: owner.username },
    })
    const stored = await Blog.findById(blog.id)
    assert.equal(stored.title, newBlog.title)
    assert.equal(stored.likes, 0)
    assert.equal(stored.user.toString(), owner.id)
    assert.equal(await Blog.countDocuments(), sampleBlogs.length + 1)

    const { body: users } = await api.get('/api/users').expect(200)
    assert.equal(users.find((user) => user.id === owner.id).blogs.length, sampleBlogs.length + 1)
    assert.deepEqual(users.find((user) => user.id === reader.id).blogs, [])
  })

  test('POST rejects missing title or URL without changing the list', async () => {
    const invalidBlogs = [{ url: newBlog.url }, { title: newBlog.title }, { ...newBlog, url: ' ' }]
    for (const blog of invalidBlogs) {
      const { body } = await api.post('/api/blogs').auth(token, { type: 'bearer' }).send(blog).expect(400)
      assert.match(body.error, /title and url/)
    }
    assert.equal(await Blog.countDocuments(), sampleBlogs.length)
  })

  test('POST rejects missing, invalid, and expired tokens', async () => {
    const expiredToken = jwt.sign({ id: owner.id }, jwtSecret, { expiresIn: -1 })
    await api.post('/api/blogs').send(newBlog).expect(401)
    await api.post('/api/blogs').auth('invalid', { type: 'bearer' }).send(newBlog).expect(401)
    await api.post('/api/blogs').auth(expiredToken, { type: 'bearer' }).send(newBlog).expect(401)
    assert.equal(await Blog.countDocuments(), sampleBlogs.length)
  })

  test('PUT changes only likes, including when the actor is a different user', async () => {
    const { user: reader, token: readerToken } = await registerAndLogin(readerDetails)
    const [original] = seededBlogs
    const { body: updated } = await api.put(`/api/blogs/${original.id}`).auth(readerToken, { type: 'bearer' })
      .send({ likes: 23, title: 'Changed title', user: reader.id }).expect(200)

    assert.equal(updated.likes, 23)
    assert.equal(updated.title, original.title)
    assert.equal(updated.user.id, owner.id)
    assert.equal((await Blog.findById(original.id)).likes, 23)
  })

  test('PUT rejects invalid likes and anonymous requests', async () => {
    const [original] = seededBlogs
    const resource = `/api/blogs/${original.id}`
    await api.put(resource).send({ likes: 7 }).expect(401)
    for (const likes of [undefined, '4', -1, 3.5, null]) {
      await api.put(resource).auth(token, { type: 'bearer' }).send({ likes }).expect(400)
    }
    assert.equal((await Blog.findById(original.id)).likes, original.likes)
  })

  test('PUT and DELETE distinguish invalid ids from missing blogs', async () => {
    const missing = new Types.ObjectId().toString()
    await api.put('/api/blogs/bad-id').auth(token, { type: 'bearer' }).send({ likes: 3 }).expect(400)
    await api.put(`/api/blogs/${missing}`).auth(token, { type: 'bearer' }).send({ likes: 3 }).expect(404)
    await api.delete('/api/blogs/bad-id').auth(token, { type: 'bearer' }).expect(400)
    await api.delete(`/api/blogs/${missing}`).auth(token, { type: 'bearer' }).expect(404)
  })

  test('DELETE requires the creator and removes the blog from the user listing', async () => {
    const { token: readerToken } = await registerAndLogin(readerDetails)
    const [original] = seededBlogs
    const resource = `/api/blogs/${original.id}`
    await api.delete(resource).expect(401)
    await api.delete(resource).auth(readerToken, { type: 'bearer' }).expect(403)
    assert.ok(await Blog.exists({ _id: original.id }))

    await api.delete(resource).auth(token, { type: 'bearer' }).expect(204)
    assert.equal(await Blog.findById(original.id), null)
    const { body: users } = await api.get('/api/users').expect(200)
    assert.deepEqual(users.find((user) => user.id === owner.id).blogs.map((blog) => blog.id), [seededBlogs[1].id])
  })
})

describe('user and login API', () => {
  test('stores a bcrypt hash and leaves credentials out of user JSON', async () => {
    const { body: result } = await api.post('/api/users').send(ownerDetails).expect(201)
    const user = await User.findById(result.id).select('+passwordHash')
    assert.equal(await bcrypt.compare(ownerDetails.password, user.passwordHash), true)
    assert.equal(user.password, undefined)
    assert.deepEqual(result, { id: user.id, username: ownerDetails.username, name: ownerDetails.name, blogs: [] })

    const { body: users } = await api.get('/api/users').expect(200)
    assert.deepEqual(users, [result])
    const { body: session } = await api.post('/api/login')
      .send({ username: ownerDetails.username, password: ownerDetails.password }).expect(200)
    assert.deepEqual(Object.keys(session).sort(), ['name', 'token', 'username'])
    assert.equal(session.name, ownerDetails.name)
    assert.equal(session.username, ownerDetails.username)
    const claims = jwt.verify(session.token, jwtSecret, { algorithms: ['HS256'] })
    assert.equal(claims.id, user.id)
    assert.equal(claims.exp - claims.iat, 3600)
  })

  test('rejects short, missing, or duplicate credentials', async () => {
    await api.post('/api/users').send(ownerDetails).expect(201)
    const invalidInputs = [
      [{ ...readerDetails, username: 'ab' }, /username/],
      [{ password: readerDetails.password }, /username/],
      [{ ...readerDetails, password: 'ab' }, /password/],
      [{ username: readerDetails.username }, /password/],
      [{ ...readerDetails, password: 'é'.repeat(37) }, /72/],
      [{ ...readerDetails, username: ownerDetails.username }, /exists/],
    ]
    for (const [details, error] of invalidInputs) {
      const { body } = await api.post('/api/users').send(details).expect(400)
      assert.match(body.error, error)
    }
    assert.equal(await User.countDocuments(), 1)
  })

  test('rejects incorrect passwords, unknown users, and non-string credentials', async () => {
    await api.post('/api/users').send(ownerDetails).expect(201)
    const inputs = [
      { ...ownerDetails, password: 'incorrect password' },
      readerDetails,
      { username: { $ne: null }, password: ownerDetails.password },
    ]
    for (const input of inputs) {
      const { body } = await api.post('/api/login').send(input).expect(401)
      assert.match(body.error, /invalid username or password/)
    }
  })

  test('isolated reset removes users and blogs and makes earlier sessions unusable', async () => {
    const { token } = await registerAndLogin(ownerDetails)
    await api.post('/api/blogs').auth(token, { type: 'bearer' }).send(newBlog).expect(201)
    await api.post('/api/testing/reset').expect(404)
    await testApi.post('/api/testing/reset').expect(204)
    assert.equal(await Blog.countDocuments(), 0)
    assert.equal(await User.countDocuments(), 0)
    await api.post('/api/blogs').auth(token, { type: 'bearer' }).send(newBlog).expect(401)
  })
})
