import type { EventContract } from "#server/contracts/emmitter.ts";
import type { EmmitterHandler, OnOptions } from "#shared/index.ts";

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
