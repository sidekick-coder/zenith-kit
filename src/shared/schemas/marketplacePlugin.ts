import { validator } from '#shared/facades/validator.ts'
import type { ValidatorOutput } from '#shared/services/ValidatorService.ts'

const v = validator.v

export interface MarketplacePluginSchema extends ValidatorOutput<typeof marketplacePluginSchema> { }

const branch = v.object({
    branch: v.string(),
    main: v.optional(v.boolean()),
})

const branchSchema = v.pipe(
    v.union([v.string(), branch]),
    v.transform((value) => {
        if (typeof value === 'string') {
            return { branch: value }
        }

        return value
    })
)

export function marketplacePluginSchema() {
    return validator.create(v => v.looseObject({
        id: v.string(),
        name: v.string(),
        description: v.string(),
        repository: v.string(),
        branches: v.optional(v.array(branchSchema), []),
        readme: v.optional(v.string()),
    }))
}
