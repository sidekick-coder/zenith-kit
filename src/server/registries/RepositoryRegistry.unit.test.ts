import {
    describe,
    expect,
    it
} from 'vitest'
import { createRepositories } from './RepositoryRegistry.ts'
import RepositoryRegistry from './RepositoryRegistry.ts'

interface TestRepositories {
    users: {
        value: string
        getValue(): string
    }
}

describe('RepositoryRegistry', () => {
    it('registers and resolves a repository', () => {
        const service = new RepositoryRegistry<TestRepositories>()
        const repository: TestRepositories['users'] = {
            value: 'users',
            getValue() {
                return this.value
            }
        }

        service.register('users', repository)

        expect(service.resolve('users')).toBe(repository)
    })

    it('unregisters a repository', () => {
        const service = new RepositoryRegistry<TestRepositories>()
        const repository: TestRepositories['users'] = {
            value: 'users',
            getValue() {
                return this.value
            }
        }
        service.register('users', repository)

        service.unregister('users')

        expect(() => service.resolve('users')).toThrow(
            'Repository users is not available'
        )
    })

    it('throws a server exception when resolving an unavailable repository', () => {
        const service = new RepositoryRegistry<TestRepositories>()

        expect(() => service.resolve('users')).toThrowError(
            expect.objectContaining({
                message: 'Repository users is not available',
                name: 'BaseException',
                status: 500
            })
        )
    })

    it('throws when using an unavailable repository through the proxy', () => {
        const service = new RepositoryRegistry<TestRepositories>()
        const repositories = createRepositories(() => service)

        expect(() => repositories.users.getValue()).toThrowError(
            expect.objectContaining({
                message: 'Repository users is not available',
                name: 'BaseException',
                status: 500
            })
        )
    })

    it('forwards repository properties and binds repository methods', () => {
        const service = new RepositoryRegistry<TestRepositories>()
        const repository: TestRepositories['users'] = {
            value: 'users',
            getValue() {
                return this.value
            }
        }
        service.register('users', repository)

        const repositories = createRepositories(() => service)

        expect(repositories.users.value).toBe('users')
        expect(repositories.users.getValue()).toBe('users')
    })
})
