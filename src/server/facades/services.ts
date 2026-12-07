import type { HttpContext } from "#server/contracts/http.ts"
import type { MiddlewareContract } from "#server/contracts/middleware.ts"
import type { RepositoryContract } from "#server/contracts/repositories.ts"
import MiddlewareService from "#server/services/MiddlewareService.ts"
import RepositoryService from "#server/services/RepositoryService.ts"

const services = {
    repositories: new RepositoryService<RepositoryContract>(),
    middleware: new MiddlewareService<MiddlewareContract, HttpContext>(),
}

export default services


