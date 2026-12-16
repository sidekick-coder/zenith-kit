import { EmmitterService as BaseEmmitterService } from "@sidekick-coder/zenith-kit/shared";
import type { EventContract } from '#server/contracts/events.ts';
import { importAll } from "#server/utils/importAll.ts";
import fs from "fs";
import type { DefineListener } from "#server/utils/defineListener.ts";

export interface EmmitterSource {
    id: string 
    directory: string
}

export default class EmmitterService extends BaseEmmitterService<EventContract> {
    public async addSource(source: EmmitterSource) {
        const exists = await fs.promises.stat(source.directory)
            .catch(() => false)
            .then(() => true)

        if (!exists) {
            this.logger.warn('source directory not found', { source: source.id, directory: source.directory })
            return
        }

        const mods = await importAll(source.directory)
        const items: DefineListener[] = []

        for (const [name, mod] of Object.entries(mods)) {
            const item = mod.default || mod as DefineListener

            if (!item || typeof item !== 'object' || !item.event || !item.listener) {
                this.logger.warn('invalid emmitter listener', { name, source: source.id, module: mod })
                continue
            }

            items.push(item)
        }

        items.forEach(item => this.on(item.event, item.listener, item.options))
    }
}
