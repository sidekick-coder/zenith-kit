import { load, dump, type DumpOptions, type LoadOptions } from "js-yaml"

export interface YmlParseOptions extends LoadOptions {

}

export interface YmlStringifyOptions extends DumpOptions {

}

function parse<T = unknown>(content: string, options?: YmlParseOptions): T {
    return load(content, options) as T
}

function stringify<T = unknown>(data: T, options?: YmlStringifyOptions): string {
    return dump(data, options)
}

export const yml = {
    parse,
    stringify
}
