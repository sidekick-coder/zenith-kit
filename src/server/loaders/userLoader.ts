import { set, get } from 'lodash-es'
import { defineLoader } from '#server/utils/defineLoader.ts'
import repositories from "#server/facades/repositories.ts";
import { createMetaLoader } from './metaLoader.ts'
import { createLoaderFactory } from '#server/utils/createLoaderFactory.ts';
import type { UserEntity } from '#shared/index.ts';

interface UserLoaderOptions {
    idKey?: string
    targetKey?: string
}

export async function loadUser<T extends Record<string, any>>(entities: T[], options?: UserLoaderOptions) {
    const idKey = options?.idKey || 'user_id'
    const targetKey = options?.targetKey || 'user'

    const ids = entities.map(e => get(e, idKey) as number).filter(Boolean)

    if (!ids.length) {
        return
    }

    const users = await repositories.users.findMany({ id: ids })

    const map = new Map(users.map(u => [u.id, u]))

    for (const entity of entities) {
        const user = map.get(get(entity, idKey) as number)

        if (user) {
            set(entity, targetKey, user)
        }
    }
}

export function createUserLoader<T extends Record<string, any>>(options?: UserLoaderOptions) {
    return defineLoader<T>({ load: (entities) => loadUser(entities, options), })
}

const loaders = {
    metas: createMetaLoader({
        sourceKey: 'id',
        targetKey: 'user_id',
        findMany: async (keys: any[]) => repositories.users.metas.findMany({ user_id: keys }),
    }),
};

export const userLoader = createLoaderFactory<UserEntity, typeof loaders>(
    loaders,
);

