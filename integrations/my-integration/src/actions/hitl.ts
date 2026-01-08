import axios from 'axios'
import { RuntimeError } from '@botpress/client'
import * as bp from '.botpress'

export const startHitl: bp.IntegrationProps['actions']['startHitl'] = async ({ ctx, client, logger, input }) => {
  try {
    logger.forBot().info(`Starting HITL session: ${JSON.stringify({ input, client, ctx })}`)
    const { userId, title = 'New HITL conversation', description = 'No description available' } = input

    // Fetch the Botpress user
    const { user } = await client.getUser({ id: userId })

    logger.forBot().info(`User: ${JSON.stringify(user)}`)

    // Generate a HITL session ID
    const hitlSessionId = `hitl-${Date.now()}`

    logger.forBot().info(`Hitl session id: ${hitlSessionId}`)

    // Create a Botpress conversation
    const { conversation } = await client.getOrCreateConversation({
      channel: 'hitl',
      tags: {
        id: hitlSessionId,
      },
    })
    logger.forBot().info(`${hitlSessionId} -> Conversation: ${JSON.stringify(conversation)}`)

    await client.updateUser({
      ...user,
      tags: {
        hitlSessionId,
      },
    })
    logger.forBot().info(`${hitlSessionId} -> Updated User: ${JSON.stringify(user)} -> ${JSON.stringify(user.tags)}`)

    // Create the HITL session on the external service
    // Since this integration uses a simple API, we'll notify the external service
    // In a real implementation, you would call your external service's API to create a ticket/session
    const { hitlApiUrl } = ctx.configuration
    try {
      const response = await axios.post(`${hitlApiUrl}`, {
        conversationId: conversation.id,
        hitlSessionId,
        userId,
        messageHistory: input.messageHistory || [],
      })
      logger.forBot().info(`${hitlSessionId} -> -> Response status: ${response.status}, data: ${JSON.stringify(response.data)}`)
    } catch (error: any) {
      logger.forBot().warn(`Failed to notify external service of HITL start: ${error.message}`)
      throw new RuntimeError(error.message)
    }

    // Yield control back to the plugin
    return {
      conversationId: conversation.id,
    }
  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    logger.forBot().error(`Error starting HITL: ${errorMessage}`)
    throw new RuntimeError(errorMessage)
  }
}

export const stopHitl: bp.IntegrationProps['actions']['stopHitl'] = async (props) => {
  props.logger.forBot().info(`Stopping HITL session: ${JSON.stringify(props)}`)
  return {
    success: true,
  }
}

export const createUser: bp.IntegrationProps['actions']['createUser'] = async ({ client, input, logger }) => {
  const { name = 'N/A', email, pictureUrl = 'N/A' } = input // forced to be {name:string, email:string, pictureUrl:string}
  if (!email) throw new RuntimeError('Email not found: ' + JSON.stringify(input))

  // Create a Botpress user (or get existing one)
  const { user: botpressUser } = await client.getOrCreateUser({
    name,
    pictureUrl,
    tags: { id: email },
  })

  // await client.setState({
  //   id: botpressUser.id,
  //   type: 'user',
  //   name: 'userInfo',
  //   payload: {
  //     name,
  //     email,
  //     pictureUrl,
  //   }
  // })

  logger.forBot().debug(`Created user: ${JSON.stringify(botpressUser)}`)

  // Yield control back to the plugin
  return { userId: botpressUser.id }
}
