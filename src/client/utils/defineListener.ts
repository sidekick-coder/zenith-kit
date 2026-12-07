import type { EventContract } from "#client/contracts/events.ts";
import type { EmmitterHandler, OnOptions } from "@sidekick-coder/zenith-kit/shared";

export interface DefineListener {
    event: string; 
    listener: (...args: any[]) => any;
    options?: OnOptions;
}

export function defineListener<K extends keyof EventContract>(event: K, listener: (args: EventContract[K]) => void, options?: OnOptions): DefineListener
export function defineListener(event: string, listener: (args: any) => void, options?: OnOptions): DefineListener
export function defineListener(event: string, listener: EmmitterHandler['listener'], options?: OnOptions): DefineListener {
    return {
        event,
        listener,
        options
    }
};

