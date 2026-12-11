import type { DefineGuard } from "#client/utils/defineGuard.ts"
import type { OmitFirst } from "#shared/utils/omit.ts"

export interface GuardContract {
    [key: string]: OmitFirst<DefineGuard<any, any>>
}

