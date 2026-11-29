import ConfigService from "@config/config.service";
import { PINO_LOGGER } from "@dependencies/dependency.tokens";
import { ApplicationLogger } from "@localtypes/logger.type";
import {
  ApplicationQueue,
  type GamePriceScraperData,
  QueueJobName,
  QueueName,
} from "@localtypes/queue.type";
import { Queue } from "bullmq";
import { inject, singleton } from "tsyringe";

import { ONE_MINUTE } from "./time/time";

@singleton()
export class GamePriceScrapingQueueBullMQ implements ApplicationQueue<GamePriceScraperData> {
  private queue!: Queue<GamePriceScraperData>;

  /**
   * Handles the game scraping queue by using BullMQ.
   * @param config - An instance of `ConfigService`.
   * @param logger - An instance of a logger that implements `ApplicationLogger`.
   */
  constructor(
    private readonly config: ConfigService,
    @inject(PINO_LOGGER) private readonly logger: ApplicationLogger,
  ) { }

  async add(job: QueueJobName, data: GamePriceScraperData): Promise<void> {
    await this.queue.add(job, data, { jobId: data.gameId });
  }

  async init(): Promise<void> {
    this.queue = new Queue<GamePriceScraperData>(
      QueueName.GAME_PRICE_SCRAPING,
      {
        connection: {
          host: this.config.getEnv("REDIS_HOST"),
          port: this.config.getEnv("REDIS_PORT"),
          password: this.config.getEnv("REDIS_PASSWORD"),
          enableOfflineQueue: false,
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: "fixed",
            delay: ONE_MINUTE * 5,
          },
          removeOnComplete: true,
          removeOnFail: true,
          // WARN: Keeping failed jobs is desired for debugging pourposes. I'm removing it for now due to redis free tier limits.
          // removeOnFail: {
          //   count: 50,
          //   age: ONE_DAY,
          // },
        },
      },
    );

    this.queue.on("error", (err) => {
      this.logger.error(err, "[GamePriceQueue] queue failed");
    });
  }

  async stop(): Promise<void> {
    this.logger.info("[GamePriceQueue] stopping the queue");
    await this.queue.close();
    this.logger.info("[GamePriceQueue] the queue stopped");
  }
}
