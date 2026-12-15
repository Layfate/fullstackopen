function getConfig() {
  if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config({ quiet: true })
  }

  const { MONGODB_URI: mongoUri, SECRET: jwtSecret, HOST: host = '127.0.0.1' } = process.env
  if (!mongoUri || !jwtSecret?.trim()) {
    throw new Error('MONGODB_URI and SECRET must be set')
  }

  const port = readPort()
  return { mongoUri, jwtSecret, host, port }
}

function readPort() {
  const port = Number(process.env.PORT ?? 3003)
  if (!Number.isInteger(port) || port < 0 || port > 65_535) {
    throw new Error('PORT must be an integer between 0 and 65535')
  }
  return port
}

module.exports = { getConfig, readPort }
