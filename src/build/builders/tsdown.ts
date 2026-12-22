import { build } from 'tsdown'
import type { UserConfig } from 'tsdown'

export function tsdown(config: UserConfig) {
    return build(config)
}


