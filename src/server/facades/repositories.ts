import { createRepositories } from "#server/services/RepositoryService.ts";
import services from "./services.ts";

const repositories = createRepositories(services.repositories)

export default repositories
