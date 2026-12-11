import BaseException from "#shared/exceptions/BaseException.ts"
import type { Constructor } from "#shared/utils/constructor.ts"

export type EntryKey = string | symbol | Constructor

export default class ContainerService {
    private entries = new Map<EntryKey, any>()

    public loadFromRecord(record: Record<string, any>): void {
        Object.entries(record).forEach(([key, value]) => {
            this.set(key, value)
        })
    }

    public toRecord(): Record<string, any> {
        const record: Record<string, any> = {}

        for (const [key, value] of this.entries.entries()) {
            record[String(key)] = value
        }

        return record
    }

    private getKey(payload: EntryKey): EntryKey {
        let key = payload

        if (typeof payload === 'function' || typeof payload === 'object') {
            key = payload.name
        }

        const isConstructor = typeof payload !== 'string' && typeof payload !== 'symbol'

        if (isConstructor && !(payload as any)?.__container_entry_key && !(payload as any)?.__container_key) {
            console.warn(`warning: The constructor ${payload?.name || payload} does not have a unique identifier. Consider adding a static property __container_key to avoid potential conflicts.`)
        }

        if (isConstructor && (payload as any)?.__container_key) {
            key = (payload as any).__container_key
        }

        if (isConstructor && (payload as any)?.__container_entry_key) {
            key = (payload as any).__container_entry_key
        }

        return key

    }

    public set(payload: EntryKey, value: any) {
        const key = this.getKey(payload)

        this.entries.set(key, value)

        return this
    }

    public has(payload: EntryKey): boolean {
        const key = this.getKey(payload)

        return this.entries.has(key)
    }

    public get<T>(payload: EntryKey): T {
        const key = this.getKey(payload)

        if (!this.entries.has(key)) {
            throw new BaseException(`Entry with key "${String(key)}" not found in container.`)
        }

        const entry = this.entries.get(key)

        return entry
    }

    public unset(payload: EntryKey): void {
        const key = this.getKey(payload)

        this.entries.delete(key)
    }

    public singleton<T>(classConstructor: Constructor<T>): T {
        const key = classConstructor.name
        const existingInstance = this.entries.get(key)

        if (existingInstance) {
            return existingInstance
        }

        const newInstance = new classConstructor()
        this.entries.set(key, newInstance)
        return newInstance
    }

    public load(entries: Record<any, any>): void {
        Object.entries(entries).forEach(([key, value]) => {
            this.set(key, value)
        })
    }

    public proxy<T = unknown>(classConstructor: Constructor<T>): T
    public proxy<T = unknown>(key: EntryKey): T
    public proxy<T = unknown>(key: EntryKey): T {
        return new Proxy({}, {
            get: (_target, prop) => {
                const entry = this.get<T>(key) as any
                const value = entry[prop]

                if (typeof value === 'function') {
                    return value.bind(entry)
                }

                return entry[prop]
            },
            set: (_target, prop, value) => {
                const entry = this.get<T>(key) as any

                entry[prop] = value

                return true
            }
        }) as T
    }

    public keys(): EntryKey[] {
        return Array.from(this.entries.keys())
    }

    public clear(): void {
        this.entries.clear()
    }
}
