const mongoose = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')

async function connectDatabase(mongoUri) {
  await mongoose.connect(mongoUri)
  await Promise.all([User.init(), Blog.init()])
}

async function disconnectDatabase() {
  await mongoose.disconnect()
}

module.exports = { connectDatabase, disconnectDatabase }
