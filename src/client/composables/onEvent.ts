import type { EventContract } from "#client/contracts/events.ts";
import type { EmmitterHandler, OnDebounceOptions, OnOptions } from "@sidekick-coder/zenith-kit/shared";
import emmitter from "#client/facades/emmitter.ts";
import { onMounted, onUnmounted } from "vue";

function onEvent<K extends keyof EventContract>(event: K, listener: (args: EventContract[K]) => void, options?: OnOptions): void
function onEvent(event: string, listener: (args: any) => void, options?: OnOptions): void
function onEvent(event: string, listener: EmmitterHandler['listener'], options?: OnOptions) {
    onMounted(() => emmitter.on(event, listener as any, options));
    onUnmounted(() => emmitter.off(event, listener));
};

function onEventDebounced<K extends keyof EventContract>(event: K, listener: (args: EventContract[K]) => void, options?: OnOptions): void
function onEventDebounced(event: string, listener: (args: any) => void, options?: OnOptions): void
function onEventDebounced(event: string, listener: EmmitterHandler['listener'], options?: OnDebounceOptions) {
    onMounted(() => emmitter.onDebounce(event, listener as any, options));
    onUnmounted(() => emmitter.off(event, listener));
}

export { onEvent, onEventDebounced };

