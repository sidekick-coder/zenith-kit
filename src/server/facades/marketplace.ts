import container from './container.ts'
import MarketplaceService from '#server/services/MarketplaceService.ts'

const marketplace = container.proxy(MarketplaceService)

export default marketplace
