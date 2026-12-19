import path from 'node:path'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { BaseException, LoggerService, type MarketplacePluginSchema  } from '@sidekick-coder/zenith-kit/shared'
import { tmpPath } from '#server/utils/basePath.ts'
import { readAndParse } from '#server/utils/readAndParse.ts'
import shell from '#server/facades/shell.ts'

export interface ScanOptions {
    cache?: boolean
}

export interface ScanDirectoryOptions {
    repository?: string
}

export interface MarketplaceScannerServiceOptions {
    logger?: LoggerService
}

export default class MarketplaceScannerService {
    public logger: LoggerService

    constructor(options: MarketplaceScannerServiceOptions = {}) {
        this.logger = options.logger ?? new LoggerService()
    }

    public getTmpDirname(uri: string): string {
        const hash = createHash('sha256')
            .update(uri)
            .digest('hex')

        return tmpPath('marketplace', hash)
    }

    public async isCached(uri: string): Promise<boolean> {
        const tmpDir = this.getTmpDirname(uri)

        return fs.promises.access(tmpDir)
            .then(() => true)
            .catch(() => false)
    }

    public async scanDirectory(directory: string, options?: ScanDirectoryOptions): Promise<MarketplacePluginSchema> {
        const pkg = await readAndParse(path.join(directory, 'package.json'))
        const zconfig = await readAndParse(path.join(directory, 'zenith.config.yml'))

        if (!zconfig.id) {
            throw new BaseException('zenith.config.yml must have an id field')
        }

        let readme: string | undefined 

        if (fs.existsSync(path.join(directory, 'README.md'))) {
            readme = await fs.promises.readFile(path.join(directory, 'README.md'), 'utf-8')
        }

        return {
            id: zconfig.id,
            repository: options?.repository ?? directory,
            name: zconfig.name ?? pkg.name,
            description: zconfig.description,
            branches: zconfig.branches || [],
            readme,
        }

    }

    public async scan(uri: string, options?: ScanOptions): Promise<MarketplacePluginSchema> {
        const dir = this.getTmpDirname(uri)
        const cached = await this.isCached(uri)

        if (cached) {
            this.logger.verbose('using cached repository', {
                uri,
                dir 
            })
        }

        if (options?.cache === false || !cached) {
            this.logger.verbose('cloning repository', {
                uri,
                dir 
            })

            await fs.promises.rm(dir, {
                recursive: true,
                force: true 
            })

            await shell.command('git', ['clone', uri, dir])
        }

        return this.scanDirectory(dir, { repository: uri, })
    }
}
