import type { HttpContext } from "#server/contracts/http.ts";
import type { MiddlewareContract } from "#server/contracts/middleware.ts";
import type { RepositoryContract } from "#server/contracts/repositories.ts";
import MiddlewareRegistry from "./MiddlewareRegistry.ts";
import RepositoryRegistry from "./RepositoryService.ts";

export default class ServiceRegistry {
    public __container_key = "ServiceRegistry"

    public repositories: RepositoryRegistry<RepositoryContract>
    public middlewares: MiddlewareRegistry<MiddlewareContract, HttpContext>

    constructor() {
        this.repositories = new RepositoryRegistry<RepositoryContract>()
        this.middlewares = new MiddlewareRegistry<MiddlewareContract, HttpContext>()
    }
}
