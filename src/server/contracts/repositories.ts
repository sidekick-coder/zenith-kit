import type RoleRepository from "#server/repositories/RoleRepository.ts";
import type TokenRepository from "#server/repositories/TokenRepository.ts";
import type UserRepository from "#server/repositories/UserRepository.ts";

export interface RepositoryContract {
    users: UserRepository
    // tokens: TokenRepository,
    roles: RoleRepository,
}
