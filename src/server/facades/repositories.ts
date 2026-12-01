import RoleRepository from "#server/repositories/RoleRepository.ts";
import TokenRepository from "#server/repositories/TokenRepository.ts";
import UserRepository from "#server/repositories/UserRepository.ts";
import database from "./database.ts";

const repositories = {
    users: new UserRepository(database),
    tokens: new TokenRepository(database),
    roles: new RoleRepository(database),
}

export default repositories
