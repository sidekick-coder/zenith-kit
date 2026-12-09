import type { ServiceEvent } from "#client/registries/ServiceRegistry.ts"
import type { LayoutEvents } from "#client/services/LayoutService.ts"
import type { MenuEvents } from "#client/services/MenuService.ts"
import type { RouterEvents } from "#client/services/RouterService.ts"

export interface EventContract extends RouterEvents, LayoutEvents, MenuEvents, ServiceEvent {
    [key: string]: any
}

export { }
