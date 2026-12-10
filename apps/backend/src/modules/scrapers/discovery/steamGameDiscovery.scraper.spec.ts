import ConfigService from '@config/config.service'
import { DatabaseService } from '@database/database.service'
import { AxiosService } from '@infra/axios.service'
import { PinoLogger } from '@infra/pino.logger'
import { NotificationQueueBullMQ } from '@queue/notification.queue'
import { sql } from 'kysely'

import { SteamGameDiscoveryScraper } from './steamGameDiscovery.scraper'

describe('SteamGameDiscoveryScraper', () => {
  let scraper: SteamGameDiscoveryScraper
  let database: DatabaseService
  let notificationQueue: NotificationQueueBullMQ

  beforeEach(async () => {
    const http = new AxiosService(new PinoLogger())
    const logger = new PinoLogger()
    const config = new ConfigService(logger)
    notificationQueue = new NotificationQueueBullMQ(config, logger)
    database = new DatabaseService(config, logger)
    scraper = new SteamGameDiscoveryScraper(database, notificationQueue, http, logger)

    await database.connect()
    await sql`DELETE FROM game`.execute(database.getClient())
  })

  afterEach(async () => {
    await sql`DELETE FROM game`.execute(database.getClient())
    await database.disconnect()
  })

  it('should discover games, insert them in the database and notify', async () => {
    const notificationSpy = jest.spyOn(notificationQueue, 'add').mockResolvedValue()
    const client = database.getClient()

    await scraper.discoveryGames(2)

    const result = await client
      .selectFrom('game')
      .select(({ fn }) => [fn.count('id').as('total')])
      .executeTakeFirst()

    expect(result?.total).toBeGreaterThan(0)
    expect(notificationSpy).toHaveBeenCalled()
  }, 1000 * 30)
})
