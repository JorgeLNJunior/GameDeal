import { AMQPQueue, AMQPSession, BuiltinCoders, BuiltinParsers } from '@cloudamqp/amqp-client'
import ConfigService from '@config/config.service'
import { PINO_LOGGER } from '@dependencies/dependency.tokens'
import { ApplicationLogger } from '@localtypes/logger.type'
import {
  ApplicationQueue,
  type GamePriceScraperData,
  QueueJobName,
  QueueName,
} from '@localtypes/queue.type'
import { getAmqpSession } from '@shared/amqp.session'
import { inject, singleton } from 'tsyringe'

@singleton()
export class GamePriceScrapingQueueRabbitMQ implements ApplicationQueue<GamePriceScraperData> {
  private queue?: AMQPQueue<BuiltinParsers, BuiltinCoders, 'application/json'>
  private session?: AMQPSession<BuiltinParsers, BuiltinCoders, 'application/json'>

  /**
   * Handles the game scraping queue by using RabbitMQ.
   * @param config - An instance of `ConfigService`.
   * @param logger - An instance of a logger that implements `ApplicationLogger`.
   */
  constructor(
    private readonly config: ConfigService,
    @inject(PINO_LOGGER) private readonly logger: ApplicationLogger,
  ) { }

  async add(job: QueueJobName, data: GamePriceScraperData): Promise<void> {
    if (this.queue === undefined) throw new Error('[GamePriceScrapingQueueRabbitMQ] queue is not initialized')
    await this.queue.publish(data, { type: job, messageId: data.gameId })
  }

  async init(): Promise<void> {
    try {
      if (this.session !== undefined) {
        this.logger.warn('[GamePriceScrapingQueueRabbitMQ] skipping session initialization, it is already initialized')
        return
      }
      this.session = await getAmqpSession(this.config, this.logger)

      this.queue = await this.session.queue(QueueName.GAME_PRICE_SCRAPING, {
        durable: true,
        arguments: {
          'x-queue-type': 'quorum'
        }
      })
    } catch (err) {
      this.session = undefined
      this.queue = undefined
      throw err
    }
  }

  async stop(): Promise<void> {
    if (this.session === undefined) {
      this.logger.warn('[GamePriceScrapingQueueRabbitMQ] not stopping because the session is not initialized')
      return
    }

    this.logger.info('[GamePriceScrapingQueueRabbitMQ] stopping the queue')
    await this.session.stop()
    this.logger.info('[GamePriceScrapingQueueRabbitMQ] the queue stopped')

    this.queue = undefined
    this.session = undefined
  }
}
