import type { GuardContract } from "#client/contracts/guards.ts";
import type { NavigationGuard } from "vue-router";
import services from "./services";

function guard<K extends keyof GuardContract>(guard: K, ...args: Parameters<GuardContract[K]>): NavigationGuard {
    return async (to, from) => {
        const executor = services.guards.create({
            to,
            from,
        })

        return executor(guard, ...args)
    }
}

export default guard;

