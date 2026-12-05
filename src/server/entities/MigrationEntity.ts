import BaseException from "#shared/exceptions/BaseException.ts";
import type { Kysely } from "kysely";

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
        const mod = await import(this.filename)

        if (mod.skip) {
            this.status = 'skipped'
            return 'skipped'
        }

        if (typeof mod.up !== 'function') {
            throw new BaseException(`Migration ${this.name} does not export an up function`)
        }

        await mod.up(db)

        this.status = 'executed'
        return 'executed'
    }

    public async down(db: Kysely<any>): Promise<MigrationEntityData['status']> {
        const mod = await import(this.filename)

        if (mod.skip) {
            this.status = 'skipped'
            return 'skipped'
        }

        if (typeof mod.down !== 'function') {
            throw new BaseException(`Migration ${this.name} does not export a down function`)
        }

        await mod.down(db)

        return 'executed'
    }
}

