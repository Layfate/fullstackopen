const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  username: { type: String, trim: true, required: true, minlength: 3, unique: true },
  name: { type: String, trim: true, default: '' },
  passwordHash: { type: String, required: true, select: false },
}, {
  toJSON: {
    virtuals: true,
    transform(_document, result) {
      result.id = result._id.toString()
      delete result._id
      delete result.__v
      delete result.passwordHash
    },
  },
})

// The inverse relationship is computed from Blog.user to keep one source of ownership.
userSchema.virtual('blogs', {
  ref: 'Blog',
  localField: '_id',
  foreignField: 'user',
})

module.exports = mongoose.model('User', userSchema)
