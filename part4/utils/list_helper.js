const dummy = () => 1

const totalLikes = (blogs) => blogs.reduce((total, blog) => total + blog.likes, 0)

function favoriteBlog(blogs) {
  let favorite = null
  for (const blog of blogs) {
    if (!favorite || blog.likes > favorite.likes) {
      favorite = blog
    }
  }
  return favorite
}

function leadingAuthor(blogs, metric, contribution) {
  const totals = new Map()
  for (const blog of blogs) {
    totals.set(blog.author, (totals.get(blog.author) ?? 0) + contribution(blog))
  }

  let leader = null
  for (const [author, amount] of totals) {
    if (!leader || amount > leader[metric]) {
      leader = { author, [metric]: amount }
    }
  }
  return leader
}

const mostBlogs = (blogs) => leadingAuthor(blogs, 'blogs', () => 1)
const mostLikes = (blogs) => leadingAuthor(blogs, 'likes', (blog) => blog.likes)

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
