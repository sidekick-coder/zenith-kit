import type DatabaseGateway from "#server/gateways/DatabaseGateway.ts"

export default class DatabaseNormalizeService {
    public db: DatabaseGateway<any>
    
    constructor(db: DatabaseGateway<any>) {
        this.db = db
    }

    public get dialect(): string {
        return this.db._dialect_identifier
    }

    public sqliteValue(value: any): any {
        if (typeof value === 'boolean') {
            return value ? 1 : 0
        }

        if (value instanceof Date) {
            return value.toISOString()
        }

        return value
    }

    public value(value: any): any {
        const normalizers: Record<string, (value: any) => any> = { }

        normalizers['sqlite'] = (value) => this.sqliteValue(value)
        normalizers['memory'] = (value) => this.sqliteValue(value)

        const normalizer = normalizers[this.dialect]

        if (normalizer) {
            return normalizer(value)
        }

        return value
    }

    public record<T extends Record<string, any>>(data: T): T {
        const normalized: Record<string, any> = {}

        for (const [key, value] of Object.entries(data)) {
            normalized[key] = this.value(value)
        }

        return normalized as T
    }
}
