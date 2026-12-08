import { BaseException } from "@sidekick-coder/zenith-kit/shared";

class RepositoryNotAvailableException extends BaseException {
    constructor(name: PropertyKey) {
        super(`Repository ${String(name)} is not available`, 500)
    }
}

export function createRepositories<T extends Record<string, any> = Record<string, any>>(
    service: () => RepositoryRegistry<T>
): T {
    return new Proxy({} as T, {
        get(_, property: string) {
            return new Proxy({}, {
                get(_, method: string) {
                    const repository = service().resolve(
                        property as keyof T
                    )

                    const value = (repository as any)[method]

                    return typeof value === 'function'
                        ? value.bind(repository)
                        : value
                }
            })
        }
    })
}

export default class RepositoryRegistry<T extends Record<string, any> = Record<string, any>> {
    private registered = new Map<keyof T, unknown>()

    register<K extends keyof T>(
        name: K,
        repository: T[K]
    ) {
        this.registered.set(name, repository)
    }

    unregister(name: keyof T) {
        this.registered.delete(name)
    }

    resolve<K extends keyof T>(name: K): T[K] {
        const repository = this.registered.get(name)

        if (!repository) {
            throw new RepositoryNotAvailableException(name)
        }

        return repository as T[K]
    }
}
