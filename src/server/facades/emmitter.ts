import container from './container.ts'
import EmmitterService from '#server/services/EmmitterService.ts'

const emmitter = container.proxy<EmmitterService>(EmmitterService)

export default emmitter

