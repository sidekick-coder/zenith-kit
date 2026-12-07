import { EmmitterService as BaseEmmitterService } from "@sidekick-coder/zenith-kit/shared";
import type { EventContract } from '#client/contracts/events.ts';

export interface EmmitterSource {
    id: string
    files: Record<string, any>
}

export default class EmmitterService extends BaseEmmitterService<EventContract> {
    public async addSource(source: EmmitterSource) {
        for (const [name, mod] of Object.entries(source.files)) {
            let item = mod

            if (typeof item === 'function') {
                item = await item()
            }

            if (item.default) {
                item = item.default
            }

            if (!item || typeof item !== 'object' || !item.event || !item.listener) {
                this.logger.warn('invalid emmitter listener', { name, source: source.id, module: mod })
                continue
            }

            this.on(item.event, item.listener, item.options)
        }

    }
}
