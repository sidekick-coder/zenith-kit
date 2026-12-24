import { get } from "lodash-es";
import { defineLoader, type Loader } from "./defineLoader";
import type { LoaderFactory } from "./loaderFactory";

interface NestedLoaderOptions {
    map: string | ((entity: any) => any);
    refine?: (items: any[]) => any[];
}

function nestedLoader(loader: Loader, options: NestedLoaderOptions) {
    return defineLoader((entities) => {
        let related = [] as any[];

        for (const entity of entities) {
            let value: any;

            if (typeof options.map === "function") {
                value = options.map(entity);
            }

            if (typeof options.map === "string") {
                value = get(entity, options.map);
            }

            if (value) {
                related.push(value);
            }
        }

        if (options.refine) {
            related = options.refine(related);
        }

        return loader.load(related);
    });
}

export type NestedLoaderRecord<P extends string, K extends string> = {
    [N in K as `${P}.${N}`]: Loader;
};

export function nestedLoaderRecord<F extends LoaderFactory<any, any>, P extends string>(
    factory: F,
    prefix: P,
    options: NestedLoaderOptions,
): NestedLoaderRecord<P, F["keys"][number] & string> {
    const result = {} as Record<string, Loader>;

    for (const name of factory.keys) {
        const loader = factory.loaders[name as string];

        result[`${prefix}.${String(name)}`] = nestedLoader(loader, options);
    }

    return result as NestedLoaderRecord<P, F["keys"][number] & string>;
}

