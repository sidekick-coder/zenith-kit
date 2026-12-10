import type { DefineGuard } from "#client/utils/defineGuard.ts"
import type { OmitFirst } from "../../../dist/shared/index.d.mts"

export interface GuardContract {
    [key: string]: OmitFirst<DefineGuard<any, any>>
}

