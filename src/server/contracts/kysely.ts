import type { Kysely } from 'kysely'
import type { DatabaseContract } from './database.ts';

export interface DatabaseKysely extends Kysely<DatabaseContract> {
}
