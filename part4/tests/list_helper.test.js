const assert = require('node:assert/strict')
const { describe, test } = require('node:test')
const { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes } = require('../utils/list_helper')

const blogs = [
  { title: 'Designing for poor connections', author: 'Avery Chen', likes: 3 },
  { title: 'Readable SQL queries', author: 'Robin Patel', likes: 12 },
  { title: 'Explaining empty states', author: 'Avery Chen', likes: 7 },
  { title: 'Cache keys in practice', author: 'Kai Wilson', likes: 2 },
]

test('dummy returns one', () => {
  assert.equal(dummy([]), 1)
  assert.equal(dummy(blogs), 1)
})

describe('total likes', () => {
  test('returns zero for an empty list', () => assert.equal(totalLikes([]), 0))
  test('uses the only blog when there is one', () => assert.equal(totalLikes(blogs.slice(0, 1)), 3))
  test('sums a list of likes', () => assert.equal(totalLikes(blogs), 24))
})

describe('favorite blog', () => {
  test('has no winner for an empty list', () => assert.equal(favoriteBlog([]), null))
  test('returns the only blog when there is one', () => assert.deepEqual(favoriteBlog(blogs.slice(0, 1)), blogs[0]))
  test('returns the full blog with the most likes', () => assert.deepEqual(favoriteBlog(blogs), blogs[1]))
  test('keeps the first blog in a tie', () => {
    const tie = [blogs[0], { ...blogs[1], likes: blogs[0].likes }]
    assert.deepEqual(favoriteBlog(tie), tie[0])
  })
})

describe('most blogs', () => {
  test('has no winner for an empty list', () => assert.equal(mostBlogs([]), null))
  test('counts posts by author', () => assert.deepEqual(mostBlogs(blogs), { author: 'Avery Chen', blogs: 2 }))
  test('keeps the first author in a tie', () => {
    assert.deepEqual(mostBlogs(blogs.slice(0, 2)), { author: 'Avery Chen', blogs: 1 })
  })
})

describe('most likes', () => {
  test('has no winner for an empty list', () => assert.equal(mostLikes([]), null))
  test('sums likes by author', () => assert.deepEqual(mostLikes(blogs), { author: 'Robin Patel', likes: 12 }))
  test('finds the highest combined likes even when another author has the favorite blog', () => {
    const extraBlog = { title: 'Describing latency', author: 'Avery Chen', likes: 4 }
    assert.deepEqual(mostLikes([...blogs, extraBlog]), { author: 'Avery Chen', likes: 14 })
  })
})
