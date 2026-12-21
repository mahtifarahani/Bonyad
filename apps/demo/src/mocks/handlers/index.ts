import { customerHandlers } from './customers'
import { dashboardHandlers } from './dashboard'
import { logHandlers } from './logs'
import { orderHandlers } from './orders'
import { productHandlers } from './products'
import { settingsHandlers } from './settings'

export const handlers = [
  ...dashboardHandlers,
  ...orderHandlers,
  ...customerHandlers,
  ...productHandlers,
  ...logHandlers,
  ...settingsHandlers,
]
