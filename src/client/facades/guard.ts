import type { GuardContract } from "#client/contracts/guards.ts";
import type { NavigationGuardWithThis } from "vue-router";
import services from "./services";

function guard<K extends keyof GuardContract>(guard: K, ...args: Parameters<GuardContract[K]>): NavigationGuardWithThis<undefined> {
    return async (to, from) => {
        const executor = services.guards.create({
            to,
            from,
        })

        const result = await executor(guard, ...args)

        return result
    }
}

guard.required = function <K extends keyof GuardContract>(guard: K, ...args: Parameters<GuardContract[K]>): NavigationGuardWithThis<undefined> {
    return async (to, from) => {
        const executor = services.guards.create({
            to,
            from,
        }, { required: true })

        return executor(guard, ...args)
    }
}

export default guard;

