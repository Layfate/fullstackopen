const { existsSync } = require('node:fs')
const { loadEnvFile } = require('node:process')
const mongoose = require('mongoose')
const Person = require('./models/person')

if (existsSync(`${__dirname}/.env`)) {
  loadEnvFile(`${__dirname}/.env`)
}

const getConnection = (args) => {
  if (args.length === 0 || args.length === 2) {
    if (!process.env.MONGODB_URI) {
      throw new Error('Set MONGODB_URI in .env or in the environment.')
    }

    return { uri: process.env.MONGODB_URI, person: args }
  }

  if (args.length === 1 || args.length === 3) {
    const template = process.env.MONGODB_URI_TEMPLATE

    if (!template?.includes('{password}')) {
      throw new Error('Set MONGODB_URI_TEMPLATE with a {password} placeholder to pass a password on the command line.')
    }

    const [password, ...person] = args
    return { uri: template.replace('{password}', encodeURIComponent(password)), person }
  }

  throw new Error('Usage: node mongo.js [password] ["Full Name" number]')
}

const run = async () => {
  const { uri, person: [name, number] } = getConnection(process.argv.slice(2))

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    await Person.init()

    if (name === undefined) {
      const people = await Person.find().sort({ name: 1 })
      console.log('phonebook:')
      people.forEach((person) => console.log(`${person.name} ${person.number}`))
      return
    }

    const saved = await Person.create({ name, number })
    console.log(`added ${saved.name} number ${saved.number} to phonebook`)
  } finally {
    await mongoose.disconnect()
  }
}

run().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
