import { AMQPSession, BuiltinCoders, builtinCoders, BuiltinParsers, builtinParsers } from '@cloudamqp/amqp-client'
import ConfigService from '@config/config.service'
import { ApplicationLogger } from '@localtypes/logger.type'

type AmqpSession = AMQPSession<BuiltinParsers, BuiltinCoders, 'application/json'>

let sessionPromise: Promise<AmqpSession> | undefined

export async function getAmqpSession(config: ConfigService, logger: ApplicationLogger): Promise<AmqpSession> {
  if (sessionPromise !== undefined) {
    return sessionPromise
  }

  const url = config.getEnv<string>('RABBITMQ_URL')
  if (url == null || url === '') {
    throw new Error('RABBITMQ_URL environment variable is not set')
  }

  sessionPromise = AMQPSession.connect(url, {
    parsers: builtinParsers,
    coders: builtinCoders,
    defaultContentType: 'application/json',
    maxRetries: 0,
    onconnect: () => logger.info('[AmqpSession] connected to the session'),
    ondisconnect: (err) => logger.warn(err, '[AmqpSession] disconnected from the session'),
    onfailed: (err) => logger.error(err, '[AmqpSession] connection retry exhausted'),
  })

  try {
    return await sessionPromise
  } catch (err) {
    sessionPromise = undefined
    throw err
  }
}
