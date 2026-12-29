import { AMQPQueue, AMQPSession, BuiltinCoders, BuiltinParsers } from '@cloudamqp/amqp-client'
import ConfigService from '@config/config.service'
import { PINO_LOGGER } from '@dependencies/dependency.tokens'
import { ApplicationLogger } from '@localtypes/logger.type'
import { GamePriceScraperData, QueueName } from '@localtypes/queue.type'
import { ApplicationWorker } from '@localtypes/worker'
import { getAmqpSession } from '@shared/amqp.session'
import { inject, singleton } from 'tsyringe'

import { GameJobProcessor } from '../game.job.processor'

@singleton()
export class GamePriceScrapingWorkerRabbitMQ implements ApplicationWorker {
  private queue?: AMQPQueue<BuiltinParsers, BuiltinCoders, 'application/json'>
  private session?: AMQPSession<BuiltinParsers, BuiltinCoders, 'application/json'>

  /**
   * Handles the game worker.
   * @param gameJobProcessor - An instance of `GameJobProcessor`.
   * @param config - An instance of `ConfigService`.
   * @param logger - An instance of `ApplicationLogger`.
   */
  constructor(
    private readonly gameJobProcessor: GameJobProcessor,
    private readonly config: ConfigService,
    @inject(PINO_LOGGER) private readonly logger: ApplicationLogger,
  ) { }

  async init(): Promise<void> {
    try {
      if (this.session !== undefined) {
        this.logger.warn('[GamePriceScrapingWorkerRabbitMQ] skipping session initialization, it is already initialized')
        return
      }
      this.session = await getAmqpSession(this.config, this.logger)

      this.queue = await this.session.queue(QueueName.GAME_PRICE_SCRAPING, {
        durable: true,
      })

      this.queue.subscribe(async (msg) => {
        try {
          const bodyString = msg.bodyString()
          if (bodyString == null) {
            this.logger.warn('[GamePriceScrapingWorkerRabbitMQ] received a null message')
            return
          }
          const jobData: GamePriceScraperData = JSON.parse(bodyString)

          // TODO: max retry failed jobs
          await this.gameJobProcessor.scrapePrice(jobData)
          if (!msg.isAcked) {
            msg.ack()
          }
        } catch {
          if (!msg.isAcked) {
            msg.nack()
          }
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
      this.logger.warn('[GamePriceScrapingWorkerRabbitMQ] not stopping because the session is not initialized')
      return
    }

    this.logger.info('[GamePriceScrapingWorkerRabbitMQ] stopping the worker')
    await this.session.stop()
    this.logger.info('[GamePriceScrapingWorkerRabbitMQ] the queue stopped')

    this.queue = undefined
    this.session = undefined
  }
}
