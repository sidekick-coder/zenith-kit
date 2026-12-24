import { url } from './urlValidator.ts'
import * as v from 'valibot'

export interface LimitOptions {
    limit?: number
    limit_max?: number
    limit_min?: number
}

export interface OrderOptions {
    order_by?: string[]
    order_direction?: ('asc' | 'desc')[]
    order_fields?: string[]
}


export interface PaginationParams extends LimitOptions, OrderOptions {}

const limit = (options: LimitOptions = {}) => v.pipe(
    url.number(),
    v.minValue(options.limit_min ?? 1),
    v.maxValue(options.limit_max ?? 100)
)

const orderBy = (options: OrderOptions = {}) => options.order_fields ? url.array(v.picklist(options.order_fields)) : url.array(v.string())
const orderDirection = () =>  url.array(v.union([v.literal('asc'), v.literal('desc')]))

export const base = (options: PaginationParams = {}) => v.object({
    page: v.optional(url.number(), 1),
    limit: v.optional(limit(options), options.limit ?? 100),
    orderBy: v.nullish(orderBy(options), options.order_by),
    orderDirection: v.nullish(orderDirection(), options.order_direction),
})

export function pagination(options: PaginationParams = {}) {
    return base(options)
}

pagination.base = base
pagination.limit = limit 
pagination.orderBy = orderBy
pagination.orderDirection = orderDirection
