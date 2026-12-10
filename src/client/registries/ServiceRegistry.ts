import type { GuardContract } from "#client/contracts/guards.ts";
import type { NavigationContext } from "#client/contracts/navigation.ts";
import ComponentRegistry from "./ComponentRegistry.ts";
import GuardRegistry from "./GuardRegistry.ts";

export interface ServiceEvent {
    'services:registered': {
        services: ServiceRegistry
    }
}

export default class ServiceRegistry {
    public static __container_key = "ServiceRegistry"

    public guards: GuardRegistry<GuardContract, NavigationContext>
    public components: ComponentRegistry

    constructor() {
        this.guards = new GuardRegistry()
        this.components = new ComponentRegistry()
    }
}
