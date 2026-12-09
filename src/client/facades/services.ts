import ServiceRegistry from "#client/registries/ServiceRegistry.ts";
import container from "./container.ts";

const services = container.proxy(ServiceRegistry)

export default services
