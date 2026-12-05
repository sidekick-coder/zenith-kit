import BaseException from "#shared/exceptions/BaseException.ts";
import type { Kysely } from "kysely";
import type { Migration } from "#server/utils/defineMigration.ts";
import { pathToFileURL } from "node:url";

export interface MigrationEntityData {
    name: string;
    status: 'pending' | 'executed' | 'skipped';
    source: string | null;
    filename: string;
    executedAt: Date | null;
}

export default class MigrationEntity {
    public name: string
    public status: MigrationEntityData['status']
    public source: string | null
    public filename: string
    public executedAt: Date | null

    constructor(data: MigrationEntityData) {
        this.name = data.name
        this.source = data.source
        this.status = data.status
        this.filename = data.filename
        this.executedAt = data.executedAt
    }

    public async up(db: Kysely<any>): Promise<MigrationEntityData['status']> {
        const url = pathToFileURL(this.filename)

        const mod = await import(url.href)

        const migration: Migration = typeof mod.default === 'function'
            ? mod.default(db)
            : mod

        if (migration.skip) {
            this.status = 'skipped'
            return 'skipped'
        }

        if (typeof migration.up !== 'function') {
            throw new BaseException(`Migration ${this.name} does not export an up function`)
        }

        await migration.up(db)

        this.status = 'executed'
        return 'executed'
    }

    public async down(db: Kysely<any>): Promise<MigrationEntityData['status']> {
        const url = pathToFileURL(this.filename)

        const mod = await import(url.href)

        const migration: Migration = typeof mod.default === 'function'
            ? mod.default(db)
            : mod

        if (migration.skip) {
            this.status = 'skipped'
            return 'skipped'
        }

        if (typeof migration.down !== 'function') {
            throw new BaseException(`Migration ${this.name} does not export a down function`)
        }

        await migration.down(db)

        return 'executed'
    }
}

