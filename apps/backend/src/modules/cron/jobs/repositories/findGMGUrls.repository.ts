import { DatabaseService } from '@database/database.service'
import { injectable } from 'tsyringe'

@injectable()
export class FindGMGURLsRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async find(): Promise<GMGURLQueryData[]> {
    const client = this.databaseService.getClient()

    return await client
      .selectFrom('game')
      .select(['id as game_id', 'green_man_gaming_url as url'])
      .where('green_man_gaming_url', 'is not', null)
      .execute() as GMGURLQueryData[]
  }
}

interface GMGURLQueryData {
  game_id: string
  url: string
}
