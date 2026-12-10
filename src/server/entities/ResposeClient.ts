import { ConfigService, ContainerService } from "@sidekick-coder/zenith-kit/shared"
import type { ResolvableHead } from "@unhead/vue"


class ResponseClientCommon {
    public config: ConfigService
    public container: ContainerService
    public state: Map<string, any>

    constructor() {
        this.config = new ConfigService()
        this.container = new ContainerService()
        this.state = new Map<string, any>()
    }
}

class ResponseClientBrowser extends ResponseClientCommon {

}

class ResponseClientNode extends ResponseClientCommon {

}

export default class ResponseClient extends ResponseClientCommon {
    public browser: ResponseClientBrowser
    public node: ResponseClientNode
    public head: ResolvableHead[]

    constructor() {
        super()

        this.browser = new ResponseClientBrowser()
        this.node = new ResponseClientNode()
    }

    public mount() {
        const node = new ResponseClientNode()
        const browser = new ResponseClientBrowser()

        // merge state
        for (const [key, value] of this.state.entries()) {
            node.state.set(key, value)
            browser.state.set(key, value)
        }

        // merge config
        for (const [key, value] of Object.entries(this.config.toRecord())) {
            node.config.set(key, value)
            browser.config.set(key, value)
        }

        // merge container
        for (const [key, value] of Object.entries(this.container.toRecord())) {
            node.container.set(key, value)
            browser.container.set(key, value)
        }

        return {
            node,
            browser
        }

    }
}
