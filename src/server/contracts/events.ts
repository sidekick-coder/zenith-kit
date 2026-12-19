import type PageRequestContextEntity from "#server/entities/PageRequestContextEntity.ts"
import type ResponseClient from "#server/entities/ResposeClient.ts"
import type { ServiceEvent } from "#server/registries/ServiceRegistry.ts"
import type { CliEvents } from "#server/services/CliService.ts"
import type { HttpEvents } from "#server/services/HttpService.ts"
import type { MigratorEvents } from "#server/services/MigratorService.ts"
import type { RouterEvents } from "#server/services/RouterService.ts"
import type { SchedulerEvents } from "#server/services/SchedulerService.ts"
import type { SeederEvents } from "#server/services/SeederService.ts"
import type { HttpContext } from "./http"

export interface EventContract extends
    SeederEvents,
    RouterEvents,
    CliEvents,
    SchedulerEvents,
    MigratorEvents,
    ServiceEvent,
    HttpEvents {
    // page request
    'page:request:start': PageRequestContextEntity
    'page:request:before-render': PageRequestContextEntity
    'page:request:after-render': PageRequestContextEntity

    'client:created': {
        context: HttpContext
        client: ResponseClient
    }

    [key: string]: any
}

export { }
