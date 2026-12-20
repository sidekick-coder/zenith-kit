import { onMounted, onServerPrefetch, ref } from "vue"
import { useState, type UseStateOptions } from "./useState.ts"
import fetcher from "#client/facades/fetcher.ts"
import { sleep } from "#shared/index.ts"
import logger from "#client/facades/logger.ts"

export interface UseFetchOptions extends RequestInit, UseStateOptions {
    loadingDelay?: number

}

export function useFetch<T = any>(url: string, options?: UseFetchOptions) {
    const loading = ref(false)

    const state = useState<T>(`fetch:${url}`)

    let value = state.value 

    if (!value && options?.default !== undefined) {
        value = options.default()
    }

    const response = ref<T>(value)

    async function load() {
        loading.value = true

        const [error, data] = await fetcher.try<T>(url, options)

        if (error) {
            loading.value = false
            logger.error(error)
            return
        }

        if (!import.meta.env.SSR) {
            await sleep(options?.loadingDelay ?? 800)
        }

        response.value = data
        state.value = data
    }

    async function hydrate() {
        if (!state.value) {
            await load()
        }
    }

    onServerPrefetch(hydrate)

    onMounted(hydrate)

    return {
        load,
        hydrate,
        refresh: load,
        loading,
        response
    }

}
