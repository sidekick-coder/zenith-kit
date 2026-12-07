import validator from '#shared/facades/validator.ts'
import type { ValidatorOutput } from '#shared/services/ValidatorService.ts'

export type RoleSchema = ValidatorOutput<typeof roleSchema>

export const roleSchema = validator.create(v => v.object({
    id: v.number(),
    name: v.nullable(v.string()),
    description: v.string(),

    created_at: v.union([v.string(), v.date()]),
    updated_at: v.union([v.string(), v.date()]),

    deleted_at: v.nullable(v.union([v.string(), v.date()]))
}))
