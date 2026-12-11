import type { SoftDeleteTable } from '#server/utils/addSoftDeleteColumn.ts'
import type { TimestampTable } from '#server/utils/addTimestampColumns.ts'
import type { TokenSchema } from '#shared/index.ts'
import type { RoleSchema } from '#shared/schemas/roleSchema.ts'
import type { ColumnType, Generated } from 'kysely'

export interface MigrationsTable {
    name: string
    module: string | null
    executed_at: ColumnType<Date, string | undefined, never>
}

export interface UserTable extends TimestampTable, SoftDeleteTable {
    id: Generated<number>
    name: string
    username: string
    email: string
    password: string
    verified_at?: Date | string | null
}

export interface UserMetaTable extends TimestampTable, SoftDeleteTable {
    id: Generated<number>
    user_id: number
    name: string
    value: string | null
}

export interface UserRoleTable {
    user_id: number
    role_id: number
}

export interface PermissionTable extends TimestampTable, SoftDeleteTable {
    id: Generated<number>
    name: string
    description: string | null
    origin: string
    subject: string
    action: string
    conditions: string | null
}

export interface PermissionAssignmentTable {
    id: Generated<number>
    permission_id: number
    assignable_type: string
    assignable_id: string
}

// export interface OauthAccountTable extends TimestampTable, SoftDeleteTable {
//     id: Generated<number>
//     user_id: number
//     provider: string
//     provider_user_id: string
//     provider_user_email: string | null
// }
//
// export interface OauthTokenTable {
//     id: Generated<number>
//     user_id: number | null
//     provider: string | null
//     action: string
//     token: string
//     expires_at: string
//     metadata: string
// }

export interface DatabaseContract {
    users: UserTable
    user_metas: UserMetaTable
    tokens: TokenSchema
    migrations: MigrationsTable

    roles: RoleSchema
    user_roles: UserRoleTable

    permissions: PermissionTable
    permissions_assignments: PermissionAssignmentTable

    // oauth_accounts: OauthAccountTable
    // oauth_tokens: OauthTokenTable
}

export { }
