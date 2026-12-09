export default class RouterPathService {
    public filename(filename: string): string {
        let routePath = filename.replace(/\.(ts|mts|js|mjs)$/, '')

        routePath = routePath.replace(/\/index$/, '')
        routePath = routePath.replace(/^index$/, '')
        routePath = routePath.replace(/\[\.\.\.([^\]]+)]/g, '*$1')
        routePath = routePath.replace(/\[([^\]]+)]/g, ':$1')

        if (!routePath.startsWith('/')) {
            routePath = `/${routePath}`
        }

        return routePath
    }
}
