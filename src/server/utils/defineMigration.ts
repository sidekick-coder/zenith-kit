import type { Kysely } from "kysely"

export interface Migration {
    skip?: boolean 
    up: (db: Kysely<any>) => Promise<void>
    down?: (db: Kysely<any>) => Promise<void>
}

export interface DefineMigration {
    (db: Kysely<any>): Migration
}

export function defineMigration(migration: Migration | DefineMigration): DefineMigration {
    return (db: Kysely<any>) => {
        if (typeof migration === 'function') {
            return migration(db)
        }

        return migration
    }
}
