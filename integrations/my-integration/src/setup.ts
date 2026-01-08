import axios from 'axios'
import * as bp from '.botpress'
import { RuntimeError } from '@botpress/sdk'

export const register: bp.IntegrationProps['register'] = async ({ ctx, logger }) => {
  /**
   * This is called when an integration configuration is saved.
   * You should use this handler to instanciate ressources in the external service and ensure that the configuration is valid.
   */
  logger.forBot().info('Registering My Integration...')
  // Optional: Add validation here, e.g., test API connectivity
  const apiUrl = ctx.configuration.hitlApiUrl
  axios.post(`${apiUrl}/health`, {}).then((response) => {
    logger.forBot().info(`Health check successful: ${response.status}`)
  }).catch((error) => {
    logger.forBot().error(`Health check failed: ${error.message}`)
    throw new RuntimeError('Health check failed')
  })
}

export const unregister: bp.IntegrationProps['unregister'] = async ({ logger }) => {
  /**
   * This is called when a bot removes the integration.
   * You should use this handler to instanciate ressources in the external service and ensure that the configuration is valid.
   */
  logger.forBot().info('Unregistering my bot integration...')
}