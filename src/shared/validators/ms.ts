import type { MSStringValue } from '#shared/utils/ms.ts'
import * as v from 'valibot'
import { ms as parse } from '#shared/utils/ms.ts'

export function ms() {
    return v.pipe(v.string(), v.transform(value => value as MSStringValue))
}

ms.milliseconds = () => v.pipe(ms(), v.transform(parse))
ms.futureDate = () => v.pipe(
    ms(),
    v.transform(parse),
    v.transform(value => new Date(Date.now() + value)),
)
