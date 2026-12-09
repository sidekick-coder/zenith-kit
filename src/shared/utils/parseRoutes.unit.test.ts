import { describe, expect, it, vi } from 'vitest'
import { parseFilename, parseRoute, parseRoutes } from './parseRoutes'

describe('parseFilename', () => {
    it('should transform filename to route path', () => {
        expect(parseFilename('users/[id]/[...rest]/index.ts')).toBe('/users/:id/*rest')
        expect(parseFilename('index.ts')).toBe('/')
    })

    it('should preserve suffixes', () => {
        expect(parseFilename('users/[id].post.ts')).toBe('/users/:id.post')
        expect(parseFilename('users/[id].patch.ts')).toBe('/users/:id.patch')
        expect(parseFilename('users/[id].delete.ts')).toBe('/users/:id.delete')
        expect(parseFilename('users/[id].put.ts')).toBe('/users/:id.put')
        expect(parseFilename('users/[id].update.ts')).toBe('/users/:id.update')
    })
})

describe('parseRoute', () => {
    it('normalizes index, parameter, and catch-all segments', () => {
        const handler = vi.fn()

        expect(parseRoute('users/[id]/[...rest]/index', handler)).toEqual([
            {
                path: '/users/:id/*rest',
                method: 'get',
                handler,
                sortKey: 1009700
            }
        ])
    })

    it.each([
        ['users.post', 'post'],
        ['users.patch', 'patch'],
        ['users.delete', 'delete'],
        ['users.put', 'put']
    ] as const)('recognizes the %s method suffix', (path, method) => {
        const handler = vi.fn()

        expect(parseRoute(path, handler)[0]).toMatchObject({
            path: '/users',
            method,
            handler
        })
    })

    it('maps update routes to both PUT and PATCH', () => {
        const handler = vi.fn()

        expect(parseRoute('users/[id].update', handler)).toEqual([
            expect.objectContaining({
                path: '/users/:id',
                method: 'put',
                handler
            }),
            expect.objectContaining({
                path: '/users/:id',
                method: 'patch',
                handler
            })
        ])
    })

    it('uses GET and adds a leading slash by default', () => {
        const handler = vi.fn()

        expect(parseRoute('index', handler)[0]).toMatchObject({
            path: '/',
            method: 'get',
            handler
        })
    })
})

describe('parseRoutes', () => {
    it('sorts static routes before parameter and catch-all routes', () => {
        const handlers = {
            static: vi.fn(),
            parameter: vi.fn(),
            catchAll: vi.fn()
        }

        const routes = parseRoutes({
            'users/[...path]': handlers.catchAll,
            'users/[id]': handlers.parameter,
            'users/index': handlers.static
        })

        expect(routes.map(({ path, method, handler }) => ({ path, method, handler }))).toEqual([
            { path: '/users', method: 'get', handler: handlers.static },
            { path: '/users/:id', method: 'get', handler: handlers.parameter },
            { path: '/users/*path', method: 'get', handler: handlers.catchAll }
        ])
    })
})
