import {
    createRouter as createVueRouter,
    createMemoryHistory,
    createWebHistory,
    Router as VueRouter
} from 'vue-router'
import type { NavigationGuard, Router } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { DefineComponent } from 'vue'
import set from 'lodash-es/set.js'

export interface RouterEvents {
    'router:registered': {
        router: RouterService
    }
    'router:loaded': {
        router: RouterService
    }
}

export interface RouterSource {
    files: Record<string, any>
    prefix?: string
    layout?: string | ((record: RouteRecordRaw) => string)
    /** @deprecated use guard instead */
    guards?: NavigationGuard | NavigationGuard[];
    guard?: NavigationGuard | NavigationGuard[];
    strip?: (string | RegExp)[];
    exclude?: (string | RegExp)[];
    refine?: (records: RouteRecordRaw[]) => RouteRecordRaw[];
    transform?: (record: RouteRecordRaw) => RouteRecordRaw;
}

interface RouterServiceOptions {
    ssr?: boolean
    debug?: boolean
}

export default class RouterService {
    public static __container_entry_key = 'RouterClientService'

    public vueRouter: Router

    constructor(options: RouterServiceOptions = {}) {
        const ssr = options.ssr ?? false

        const router = createVueRouter({
            history: ssr ? createMemoryHistory() : createWebHistory(),
            routes: [],
            scrollBehavior(_to, _from, savedPosition) {
                if (savedPosition) {
                    return savedPosition
                }

                return { top: 0 }
            },
        })

        this.vueRouter = router
    }

    public addSource(source: RouterSource) {
        const strip = source.strip || []
        const exclude = source.exclude || []
        const imports = source.files

        let routes: RouteRecordRaw[] = []

        const match = (filename: string, rule: string | RegExp) => {
            if (typeof rule === 'string') {
                return filename.includes(rule)
            }

            return rule.test(filename)
        }

        for (const [filename, component] of Object.entries(imports)) {
            if (exclude.some(rule => match(filename, rule))) {
                continue
            }

            let parts = filename
                .replace(/\.vue$/, '')
                .split('/')
                .filter(p => p && !p.startsWith('.'))
                .map(part => {
                    let p = part

                    if (p.startsWith('[') && p.endsWith(']')) {
                        p = ':' + p.slice(1, -1)
                    }

                    return p
                })


            // Strip specific segments
            if (source.strip?.length) {
                parts = parts.filter(p => !strip.some(rule => match(p, rule)))
            }

            let path = parts.join('/').replace(/index$/, '')

            if (source.prefix) {
                path = source.prefix + '/' + path
            }

            if (!path.startsWith('/')) {
                path = '/' + path
            }

            if (path.endsWith('/')) {
                path = path.slice(0, -1)
            }

            const record = {
                path: path,
                component: component as DefineComponent,
                beforeEnter: [] as NavigationGuard[],
            }

            const guards: NavigationGuard[] = []

            const sourceGuard = source.guard || source.guards

            if (typeof sourceGuard === 'function') {
                guards.push(sourceGuard)
            }

            if (Array.isArray(sourceGuard)) {
                guards.push(...sourceGuard)
            }

            if (source.layout && typeof source.layout === 'string') {
                set(record, 'meta.layout', source.layout)
            }

            if (source.layout && typeof source.layout === 'function') {
                set(record, 'meta.layout', source.layout(record))
            }

            if (guards.length) {
                record.beforeEnter = guards
            }

            if (source.transform) {
                source.transform(record)
            }

            routes.push(record)
        }

        if (source.refine) {
            routes = source.refine(routes)
        }

        routes.forEach(route => this.vueRouter.addRoute(route))
    }

    public push(path: string) {
        return this.vueRouter.push(path)
    }

    public isReady() {
        return this.vueRouter.isReady()
    }

    public beforeEach: typeof this.vueRouter.beforeEach = (guard) => {
        return this.vueRouter.beforeEach(guard)
    }

    public addRoute = (route: RouteRecordRaw, parent?: string) => {
        if (parent) {
            return this.vueRouter.addRoute(parent, route)
        }

        return this.vueRouter.addRoute(route)
    }
}
