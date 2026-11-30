import { defineLoader } from "#server/utils/defineLoader.ts";
import { unflatten } from "#shared/index.ts";
import { get, set } from "lodash-es";

export interface MetaEntity {
    name: string
    value: any
    [key: string]: any
}

export interface CreateMetaLoaderOptions {
    key?: string
    sourceKey: string
    targetKey: string
    findMany(id: any[]): Promise<MetaEntity[]>
}

export function createMetaLoader(options: CreateMetaLoaderOptions) {
    return defineLoader({
        async load(entities) {
            const key = options.key || 'metas'
            const sourceKey = options.sourceKey
            const targetKey = options.targetKey

            const ids = entities.map((entity) => get(entity, sourceKey)).filter(Boolean)
            const targets = await options.findMany(ids)

            for (const entity of entities) {
                const entityTargetId = get(entity, sourceKey)
                const items = targets.filter((target) => get(target, targetKey) === entityTargetId)

                if (!items.length) {
                    set(entity, key, {})
                    continue
                }

                const record = Object.fromEntries(items.map((m) => [m.name, m.value]));

                entity.metas = unflatten(record) as Record<string, any>;
            }
        },
    });
}
