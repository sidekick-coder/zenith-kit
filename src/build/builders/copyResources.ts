import fs from 'fs'
import { globalLogger as logger } from 'tsdown'

export async function copyResources(resources: Record<string, string>) {
    for (const [src, dest] of Object.entries(resources)) {
        fs.promises.cp(src, dest, { recursive: true })

        logger.info(`${src} copied to ${dest}`)
    }
}
