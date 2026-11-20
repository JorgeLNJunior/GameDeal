import { configDotenv } from 'dotenv'
configDotenv({
  path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
  quiet: true
})

import { PINO_LOGGER } from '@dependencies/dependency.tokens'
import { ApplicationLogger } from '@localtypes/logger.type'
import { inject, injectable } from 'tsyringe'

@injectable()
export default class ConfigService {
  /**
   * Configuration class helper.
   * @param logger - An instance of `ApplicationLogger`.
   */
  constructor(@inject(PINO_LOGGER) private readonly logger: ApplicationLogger) { }

  /**
   * Gets a value of a environment variable.
   * @example
   * ```
   * const port = await configService.get<number>('PORT')
   * ```
   * @param key - The environment variable key.
   * @returns The environment variable value.
   */
  public getEnv<T>(key: EnvironmentVariable): T | undefined {
    if (process.env[key] != null) {
      return process.env[key] as unknown as T
    }

    this.logger.warn(
      `[ConfigService] the environment variable "${key}" is undefined`
    )

    return undefined
  }
}

type EnvironmentVariable =
  'ADMIN_USER' |
  'ADMIN_PASSWORD' |
  'DB_HOST' |
  'DB_NAME' |
  'DB_PORT' |
  'DB_USER' |
  'DB_PASSWORD' |
  'HOST' |
  'JWT_SECRET' |
  'PORT' |
  'REDIS_HOST' |
  'REDIS_PORT' |
  'REDIS_PASSWORD' |
  'TELEGRAM_BOT_TOKEN' |
  'TELEGRAM_CHAT_ID' |
  'WEB_APP_HOST' |
  'APP_ENVIRONMENT' |
  'RABBITMQ_USER' |
  'RABBITMQ_PASSWORD'
