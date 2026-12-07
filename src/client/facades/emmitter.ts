import container from './container.ts'
import EmmitterService from '#client/services/EmmitterService.ts'

const emmitter = container.proxy<EmmitterService>(EmmitterService)

export default emmitter
