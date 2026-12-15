const mongoose = require('mongoose')
const app = require('./app')
const Person = require('./models/person')

const start = async () => {
  const { MONGODB_URI, PORT = 3001 } = process.env

  if (!MONGODB_URI) {
    throw new Error('Set MONGODB_URI in .env or in the environment before starting the server.')
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  await Person.init()

  const server = app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Phonebook listening on port ${server.address().port}`)
  })

  server.on('error', reportStartupError)
}

const reportStartupError = async (error) => {
  console.error(`Could not start the phonebook: ${error.message}`)
  process.exitCode = 1
  await mongoose.disconnect()
}

start().catch(reportStartupError)
