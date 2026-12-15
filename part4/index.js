const { once } = require('node:events')
const createApp = require('./app')
const { getConfig } = require('./utils/config')
const { connectDatabase, disconnectDatabase } = require('./utils/database')

async function startBlogApi({ mongoUri, jwtSecret, host, port, enableTestReset = false }) {
  try {
    await connectDatabase(mongoUri)
    const app = createApp({ jwtSecret, enableTestReset })
    const server = app.listen(port, host)
    await once(server, 'listening')
    console.log(`Blog API listening on ${host}:${server.address().port}`)
    return server
  } catch (error) {
    await disconnectDatabase()
    throw error
  }
}

function registerShutdown(server, afterDisconnect = async () => {}) {
  async function shutdown() {
    process.off('SIGINT', shutdown)
    process.off('SIGTERM', shutdown)
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve())
      })
    } finally {
      try {
        await disconnectDatabase()
      } finally {
        await afterDisconnect()
      }
    }
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

async function main() {
  const server = await startBlogApi(getConfig())
  registerShutdown(server)
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Could not start Blog API: ${error.message}`)
    process.exitCode = 1
  })
}

module.exports = { startBlogApi, registerShutdown }
