import axios from 'axios'
import * as bp from '.botpress'

export const channels = {
  hitl: {
    messages: {
      text: async ({ client, conversation, ctx, user, logger, ...props }: bp.AnyMessageProps) => {
        /**
         * This is the outgoing message handler. It is called when a bot sends a message to the HITL session.
         * According to the HITL interface, this handler should:
         * 1. Retrieve the HITL session's ID from the conversation's tags
         * 2. Retrieve the external user's ID (from payload.userId if present, otherwise from attached user)
         * 3. Send the message to the HITL session
         */
        const { hitlApiUrl } = ctx.configuration

        // Extract text from payload (following hubspot-hitl pattern)
        const { text: messageText, userId: payloadUserId } = (props as any).payload as { text: string; userId?: string }

        // Retrieve the HITL session's ID from the conversation's tags
        const hitlSessionId = conversation.tags.id
        if (!hitlSessionId) {
          logger.forBot().error(`No HITL session ID found for conversation ${conversation.id}`)
          return
        }

        // Retrieve the external user's ID
        let externalUserId: string | undefined = user.tags.id

        // If the payload contains a userId parameter, the message has been sent by the end user
        // Retrieve the external user's ID from the tags of the Botpress user payload.userId
        // Note: userId is optional in the HITL text message payload schema
        if (payloadUserId) {
          const { user: botpressUser } = await client.getUser({ id: payloadUserId })
          externalUserId = botpressUser.tags.id
        }

        if (!externalUserId) {
          logger.forBot().error(`No external user ID found`)
          return
        }

        // Send the message to the HITL session
        logger.forBot().debug(`Sending message to HITL session ${hitlSessionId}: ${messageText}`)

        try {
          await axios.post(hitlApiUrl, {
            conversationId: conversation.id,
            hitlSessionId,
            message: messageText,
            userId: externalUserId,
          })
        } catch (error: any) {
          logger.forBot().error(`Failed to send message to HITL session: ${error.message}`)
          throw error
        }
      },
      // Stub handlers for other message types (not implemented, only text is supported)
      bloc: async () => {
        throw new Error('Bloc messages are not supported')
      },
      file: async () => {
        throw new Error('File messages are not supported')
      },
      video: async () => {
        throw new Error('Video messages are not supported')
      },
      audio: async () => {
        throw new Error('Audio messages are not supported')
      },
      image: async () => {
        throw new Error('Image messages are not supported')
      },
    },
  },
} satisfies bp.IntegrationProps['channels']
