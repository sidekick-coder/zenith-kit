import ServiceRegistry from "#server/registries/ServiceRegistry.ts"
import container from "./container.ts"

const services = container.proxy(ServiceRegistry)

export default services


