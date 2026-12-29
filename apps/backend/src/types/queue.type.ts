export interface ApplicationQueue<QueueData> {
  /**
   * Adds a job to the queue.
   * You must call `init()` on application initialization before calling this method.
   * @example
   * ```
   * await queue.init()
   * await queue.add(data)
   * ```
   * @param data - The data to add to the queue.
   */
  add(job: QueueJobName, data: QueueData): Promise<void>

  /**
   * Starts the queue.
   * You must call this method before adding a job to the queue.
   * @example
   * ```
   * await queue.init()
   * ```
   */
  init(): Promise<void>

  /**
   * Gracefully stops the queue
   * @example
   * ```
   * await queue.stop()
   * ```
   */
  stop(): Promise<void>
}

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
export type GamePriceScraperData = {
  gameId: string
  steamUrl: string
  nuuvemUrl: string | null
  greenManGamingUrl: string | null
}

export interface GameDiscoveryScraperData {
  id: string
  title: string
}

export enum QueueName {
  GAME_DISCOVERY = 'GameDiscovery',
  GAME_PRICE_SCRAPING = 'GamePriceScrapingQueue',
  NOTICATION = 'NotificationQueue'
}

export enum QueueJobName {
  NOTIFY_PRICE_DROP = 'NotifyPriceDrop',
  NOTIFY_NEW_GAMES = 'NotifyNewGames',
  SCRAPE_GAME_PRICE = 'ScrapeGamePrice',
  GREEN_MAN_GAMING_GAME_DISCOVERY = 'GmgGameDiscovery',
  NUUVEM_GAME_DISCOVERY = 'NuuvemGameDiscovery',
  STEAM_GAME_DISCOVERY = 'SteamGameDiscovery'
}
