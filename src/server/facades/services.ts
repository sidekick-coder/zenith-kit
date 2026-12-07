import type { RepositoryContract } from "#server/contracts/repositories.ts"
import RepositoryService from "#server/services/RepositoryService.ts"

const services = {
    repositories: new RepositoryService<RepositoryContract>(),
}

export default services


