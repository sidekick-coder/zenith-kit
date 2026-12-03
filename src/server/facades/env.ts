import EnvService from "#server/services/EnvService.ts"
import container from "./container"

const env = container.proxy(EnvService)

export default env

