import {
    describe,
    it,
    expect,
    vi
} from 'vitest'
import path from 'node:path'
import Router from './RouterService.ts'

describe('Router', () => {
    it('should add GET route and resolve it', () => {
        const router = new Router()
        const handler = vi.fn()
        router.get('/test', handler)
        const route = router.resolve('GET', '/test')
        expect(route).toBeTruthy()
        expect(route?.handler).toBe(handler)
    })

    it('should add POST route and resolve it', () => {
        const router = new Router()
        const handler = vi.fn()
        router.post('/submit', handler)
        const route = router.resolve('POST', '/submit')
        expect(route).toBeTruthy()
        expect(route?.handler).toBe(handler)
    })

    it('should return null for non-existent route', () => {
        const router = new Router()
        const route = router.resolve('GET', '/notfound')
        expect(route).toBeNull()
    })

    it('should add and resolve wildcard route', () => {
        const router = new Router()
        const handler = vi.fn()
        router.get('/files/*', handler)
        const route = router.resolve('GET', '/files/documents/test.pdf')
        expect(route).toBeTruthy()
        expect(route?.handler).toBe(handler)
    })

    it('should add routes from a source directory', async () => {
        const router = new Router()

        router.addSource({
            id: 'fixtures',
            prefix: '',
            directory: path.resolve(import.meta.dirname, '../../test/fixtures/routes')
        })

        expect(router.list()).toHaveLength(8)
        expect(router.list().map(({ path, method }) => ({ path, method }))).toEqual(expect.arrayContaining([
            { path: '/', method: 'GET' },
            { path: '/users', method: 'POST' },
            { path: '/users/:id', method: 'POST' },
            { path: '/posts/:id', method: 'PATCH' },
            { path: '/articles/:id', method: 'PUT' },
            { path: '/comments/:id', method: 'DELETE' },
            { path: '/settings', method: 'PUT' },
            { path: '/settings', method: 'PATCH' }
        ]))

        const route = router.resolve('GET', '/')

        expect(route).toBeTruthy()
        await expect(route?.handler({})).resolves.toEqual({
            route: 'index'
        })

        const userRoute = router.resolve('POST', '/users/42')

        expect(userRoute).toBeTruthy()
        await expect(userRoute?.handler({ id: '42' })).resolves.toEqual({
            route: 'user',
            id: '42'
        })

        const usersRoute = router.resolve('POST', '/users')

        expect(usersRoute).toBeTruthy()
        await expect(usersRoute?.handler({ id: '42' })).resolves.toEqual({
            route: 'user',
            id: '42'
        })
    })
})
