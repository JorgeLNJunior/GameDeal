import ConfigService from "@config/config.service";
import { PINO_LOGGER } from "@dependencies/dependency.tokens";
import { ApplicationLogger } from "@localtypes/logger.type";
import type { NotificationData } from "@localtypes/notifier.type";
import { ApplicationQueue, type QueueJobName, QueueName } from "@localtypes/queue.type";
import { Queue } from "bullmq";
import { inject, singleton } from "tsyringe";

import { ONE_MINUTE } from "./time/time";

@singleton()
export class NotificationQueueBullMQ implements ApplicationQueue<NotificationData> {
  private queue!: Queue<NotificationData>;

  /**
   * Handles the notification queue.
   * @param config - An instance of `ConfigService`.
   * @param logger - An instance of `ApplicationLogger`.
   */
  constructor(
    private readonly config: ConfigService,
    @inject(PINO_LOGGER) private readonly logger: ApplicationLogger,
  ) { }

  async add(job: QueueJobName, data: NotificationData): Promise<void> {
    await this.queue.add(job, data);
  }

  async init(): Promise<void> {
    this.queue = new Queue<NotificationData>(QueueName.NOTICATION, {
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
        // WARN: Keeping failed jobs is desired for debugging pourposes. I'm removing it now due to redis free tier limits.
        // removeOnFail: {
        //   count: 50,
        //   age: ONE_DAY,
        // },
      },
    });

    this.queue.on("error", (err) => {
      this.logger.error(err, "[NotificationQueue] queue failed");
    });
  }

  async stop(): Promise<void> {
    this.logger.info("[NotificationQueue] stopping the queue");
    await this.queue.close();
    this.logger.info("[NotificationQueue] the queue stopped");
  }
}
