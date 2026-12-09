import type RouterService from "#client/services/RouterService.ts";
import type { RouteLocationNormalized } from "vue-router";

export interface NavigationContext {
    to: RouteLocationNormalized
    from: RouteLocationNormalized
    // router: RouterService
    [key: string]: any
}

