import fs from 'fs'
import path from 'path'
import { createHash } from 'crypto'
// import { dataPath, readAndParse, serverPath } from '@sidekick-coder/zenith-kit/server'
import { BaseException, LoggerService, validator } from '@sidekick-coder/zenith-kit/shared'
import { dump } from 'js-yaml'
import MarketplaceScannerService from './MarketplaceScannerService.ts'
import { marketplacePluginSchema  } from '@sidekick-coder/zenith-kit/shared'
import type { MarketplacePluginSchema } from '@sidekick-coder/zenith-kit/shared'
import { dataPath, serverPath } from '#server/utils/basePath.ts'
import { readAndParse } from '#server/utils/readAndParse.ts'


export interface MarketplaceServiceOptions {
    logger?: LoggerService
}

export default class MarketplaceService {
    public static __container_key = 'MarketplaceService'

    public logger: LoggerService
    public scanner: MarketplaceScannerService 
    public files: Set<string>
    public plugins: MarketplacePluginSchema[]

    constructor(options: MarketplaceServiceOptions = {}) {

        this.logger = options.logger ?? new LoggerService()

        this.scanner = new MarketplaceScannerService()
        this.plugins = []
        this.files = new Set<string>()

        this.files.add(serverPath('resources', 'yml', 'marketplace.yml'))
    }

    public async findUrls(){
        const urls = new Set<string>()

        for (const f of this.files.values()) {
            const marketplace = await readAndParse(f)

            if (!marketplace?.plugins) {
                this.logger.warn(`Marketplace source ${f} has no plugins`)
                continue
            }

            for (const p of marketplace.plugins) {
                urls.add(p.repository)
            }
        }

        return Array.from(urls)
    }

    public async list(): Promise<MarketplacePluginSchema[]> {
        const folder = dataPath('marketplace')
        
        if (!fs.existsSync(folder)) {
            return []
        }

        const files = await fs.promises.readdir(folder)

        const plugins: MarketplacePluginSchema[] = []

        for (const file of files) {
            const f = path.join(folder, file)

            const data = await readAndParse(f)

            const [error, plugin] = $try.sync(() => validator.validate(data, marketplacePluginSchema))

            if (error) {
                this.logger.error(error)
                continue
            }

            if (!plugin) {
                this.logger.error(`Marketplace plugin ${f} is invalid`)
                continue
            }

            plugins.push(plugin)
        }

        return plugins
    }

    public async findByRepository(repository: string): Promise<MarketplacePluginSchema | null> {
        const plugins = await this.list()

        const plugin = plugins.find(p => p.repository === repository)

        if (!plugin) {
            throw new BaseException(`Marketplace plugin ${repository} not found`, 404)
        }

        return plugin
    }

    public async findOrFail(pluginId: string): Promise<MarketplacePluginSchema | null> {
        const plugins = await this.list()

        const plugin = plugins.find(p => p.id === pluginId)

        if (!plugin) {
            throw new BaseException(`Marketplace plugin ${pluginId} not found`, 404)
        }

        return plugin
    }

    public async load(): Promise<void> {
        const items = await this.findUrls()

        const folder = dataPath('marketplace')

        if (!fs.existsSync(folder)) {
            await fs.promises.mkdir(folder, { recursive: true })
        }

        for (const url of items) {
            const [error, data] = await $try(() => this.scanner.scan(url))

            if (error) {
                this.logger.error(error)
                continue
            }

            const hash = createHash('sha256')
                .update(url)
                .digest('hex')


            const basename = path.format({
                name: hash,
                ext: '.yml',
            })

            const filename = path.join(folder, basename)

            await fs.promises.writeFile(filename, dump(data))

            this.logger.verbose('marketplace refreshed', {
                url,
                data 
            })
        }
    }
}
