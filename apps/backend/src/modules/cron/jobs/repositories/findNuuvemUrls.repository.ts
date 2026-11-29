import { DatabaseService } from '@database/database.service'
import { injectable } from 'tsyringe'

@injectable()
export class FindNuuvemURLsRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async find(): Promise<NuuvemURLQueryData[]> {
    const client = this.databaseService.getClient()

    return await client
      .selectFrom('game')
      .select(['id as game_id', 'nuuvem_url as url'])
      .where('nuuvem_url', 'is not', null)
      .execute() as NuuvemURLQueryData[]
  }
}

interface NuuvemURLQueryData {
  game_id: string
  url: string
}
