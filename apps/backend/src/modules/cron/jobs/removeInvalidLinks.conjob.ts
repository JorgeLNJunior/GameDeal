import { AxiosService } from '@infra/axios.service'
import type { ApplicationCronJob } from '@localtypes/cron.type'
import { isAxiosError } from 'axios'
import { injectable } from 'tsyringe'

import { FindGMGURLsRepository } from './repositories/findGMGUrls.repository'
import { FindNuuvemURLsRepository } from './repositories/findNuuvemUrls.repository'
import { RemoveStoreURLRepository } from './repositories/removeStoreUrl.repository'

@injectable()
export class RemoveInvalidLinksCronJob implements ApplicationCronJob {
  public cronTime = '10 12 * * 0' // At UTC-3 12:10 on Sunday

  constructor(
    private readonly findNuuvemUrlsRepo: FindNuuvemURLsRepository,
    private readonly findGMGUrlsRepo: FindGMGURLsRepository,
    private readonly removeGameURLRepo: RemoveStoreURLRepository,
    private readonly axios: AxiosService
  ) { }

  async jobFunction(): Promise<void> {
    const nuuvemUrls = await this.findNuuvemUrlsRepo.find()

    for (const data of nuuvemUrls) {
      try {
        await this.axios.get(data.url)
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) {
          // TODO: remove in batch to decrease database load.
          await this.removeGameURLRepo.remove(data.game_id, true, false)
        }
      }
    }

    const gmgUrls = await this.findGMGUrlsRepo.find()

    for (const data of gmgUrls) {
      try {
        await this.axios.get(data.url)
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) {
          // TODO: remove in batch to decrease database load.
          await this.removeGameURLRepo.remove(data.game_id, false, true)
        }
      }
    }
  }
}
