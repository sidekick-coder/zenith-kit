import { addCollection, getIcon, type IconifyJSON } from "@iconify/vue";
import lucide from '@iconify-json/lucide/icons.json'
import logger from "#client/facades/logger.ts";

export default class IconService {
    public addCollection(name: string, data: IconifyJSON, provider?: string) {
        const succes = addCollection(data, provider)

        if (!succes) {
            logger.warn(`Failed to add icon collection "${name}". Please check the data format.`)
            return
        }
    }

    public async load() {
        this.addCollection('lucide', lucide)
    }

    public get(name: string) {
        return getIcon(name)
    }
}
