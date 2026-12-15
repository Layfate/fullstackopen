const { randomBytes } = require('node:crypto')
const { MongoMemoryServer } = require('mongodb-memory-server-core')
const { startBlogApi, registerShutdown } = require('../index')
const { readPort } = require('../utils/config')

async function main() {
  process.env.NODE_ENV = 'test'
  const port = readPort()
  const mongo = await MongoMemoryServer.create()
  try {
    const server = await startBlogApi({
      mongoUri: mongo.getUri(),
      jwtSecret: randomBytes(32),
      host: '127.0.0.1',
      port,
      enableTestReset: true,
    })
    registerShutdown(server, () => mongo.stop())
  } catch (error) {
    await mongo.stop()
    throw error
  }
}

main().catch((error) => {
  console.error(`Could not start isolated Blog API: ${error.message}`)
  process.exitCode = 1
})
