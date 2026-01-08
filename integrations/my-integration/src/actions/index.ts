import * as bp from '.botpress'
import { startHitl, stopHitl, createUser } from './hitl'

export const actions = {
  startHitl,
  stopHitl,
  createUser,
} satisfies bp.IntegrationProps['actions']
