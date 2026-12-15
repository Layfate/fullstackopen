const mongoose = require('mongoose')

const blogSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true },
  author: { type: String, trim: true, default: '' },
  url: { type: String, trim: true, required: true },
  likes: {
    type: Number,
    default: 0,
    min: 0,
    validate: Number.isSafeInteger,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
}, {
  toJSON: {
    transform(_document, result) {
      result.id = result._id.toString()
      result.user ??= null
      delete result._id
      delete result.__v
    },
  },
})

module.exports = mongoose.model('Blog', blogSchema)
