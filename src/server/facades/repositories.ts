import { createRepositories } from "#server/registries/RepositoryRegistry.ts";
import services from "./services.ts";

const repositories = createRepositories(() => services.repositories)

export default repositories
