import { BaseException } from "#shared/index.ts";
import type { Component } from "vue";

export interface ComponentEntry {
    id: string;
    area: string;
    component: Component | (() => Promise<{ default: Component }>);
    [key: string]: any;
}

export default class ComponentRegistry {
    public entries: Map<string, ComponentEntry> = new Map();

    public register(entry: ComponentEntry): void {
        if (this.entries.has(entry.id)) {
            throw new BaseException(`Component with id "${entry.id}" is already registered.`);
        }

        this.entries.set(entry.id, entry);
    }

    public find(id: string): ComponentEntry | undefined {
        return this.entries.get(id);
    }

    public findManyByArea(area: string): ComponentEntry[] {
        return Array.from(this.entries.values()).filter(entry => entry.area === area);
    }

    public findByArea(area: string): ComponentEntry | undefined {
        const entries = Array.from(this.entries.values()).filter(entry => entry.area === area);

        return entries.length > 0 ? entries[0] : undefined;
    }


}
