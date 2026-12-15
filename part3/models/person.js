const mongoose = require('mongoose')

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: [true, 'Name is required.'],
    minlength: [3, 'Name must be at least 3 characters long.'],
    unique: true,
  },
  number: {
    type: String,
    trim: true,
    required: [true, 'Phone number is required.'],
    minlength: [8, 'Phone number must be at least 8 characters long.'],
    validate: {
      validator: (number) => /^\d{2,3}-\d+$/.test(number),
      message: 'Use a two- or three-digit prefix, a hyphen, and the rest of the digits.',
    },
  },
}, {
  toJSON: {
    transform: (_document, result) => {
      result.id = result._id.toString()
      delete result._id
      delete result.__v
    },
  },
})

module.exports = mongoose.model('Person', personSchema)
