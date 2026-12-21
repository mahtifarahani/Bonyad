import { logHandlers } from './logs'
import { orderHandlers } from './orders'

export const handlers = [...orderHandlers, ...logHandlers]
