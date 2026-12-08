import { createRepositories } from "#server/registries/RepositoryService.ts";
import services from "./services.ts";

const repositories = createRepositories(services.repositories)

export default repositories
