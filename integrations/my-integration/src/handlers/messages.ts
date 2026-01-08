import * as sdk from '@botpress/sdk'
import * as bp from '.botpress'
import { print } from '../util'

export const handler: bp.IntegrationProps['handler'] = async (props) => {
  /**
   * This is the incoming request handler. It is called by the external service you are integrating with.
   */
  const {
    client,
    req: { body },
    logger,
  } = props

  logger.forBot().info(`Received request: ${JSON.stringify(props)}`)
  print(`Received request: ${JSON.stringify(props)}`)
  console.log(`Received request: ${JSON.stringify(props)}`)

  if (!body) return { status: 400, body: JSON.stringify({ error: 'No body' }) }

  let parsedBody: unknown
  try {
    parsedBody = JSON.parse(body)
  } catch {
    return { status: 400, body: JSON.stringify({ error: 'Invalid JSON Body' }) }
  }

  logger.forBot().info(`Parsed body: ${JSON.stringify(parsedBody)}`)
  print(`Parsed body: ${JSON.stringify(parsedBody)}`)
  console.log(`Parsed body: ${JSON.stringify(parsedBody)}`)

  const parseResult = sdk.z
    .object({
      hitlSessionId: sdk.z.string(), // External HITL session ID (required)
      userId: sdk.z.string(), // External user ID (required)
      message: sdk.z.string(), // Message text (required)
    })
    .safeParse(parsedBody)

  logger.forBot().info(`Parsed Result: ${JSON.stringify(parseResult)}`)
  print(`Parsed Result: ${JSON.stringify(parseResult)}`)
  console.log(`Parsed Result: ${JSON.stringify(parseResult)}`)

  if (!parseResult.success) {
    return {
      status: 400,
      body: JSON.stringify({ error: 'Invalid body' }),
    }
  }

  logger.forBot().info(`Successfully parsed Result: ${JSON.stringify(parseResult)}`)
  print(`Successfully parsed Result: ${JSON.stringify(parseResult)}`)
  console.log(`Parsed Result: ${JSON.stringify(parseResult)}`)

  const { hitlSessionId, userId: externalUserId, message: inboundMessage } = parseResult.data

  logger.forBot().info(`Processing message: ${JSON.stringify({ hitlSessionId, externalUserId, inboundMessage })}`)
  print(`Processing message: ${JSON.stringify({ hitlSessionId, externalUserId, inboundMessage })}`)
  console.log(`Processing message: ${JSON.stringify({ hitlSessionId, externalUserId, inboundMessage })}`)

  // Retrieve the Botpress conversation from the HITL session's metadata
  // According to HITL interface docs: "Retrieve the Botpress conversation's ID from the HITL session's metadata"
  // The HITL session ID is stored in conversation tags as 'id'
  const { conversation } = await client.getOrCreateConversation({
    channel: 'hitl',
    tags: {
      id: hitlSessionId,
    },
  })
  logger.forBot().info(`Retrieved conversation by HITL session ID: ${hitlSessionId} -> ${conversation.id}`)

  // Retrieve the Botpress user from the external user's ID
  // According to HITL interface docs: "Retrieve the external user's ID from the HITL session's metadata"
  // The external user ID is stored in user tags as 'id'
  const { user } = await client.getOrCreateUser({
    tags: {
      id: externalUserId,
    },
  })
  logger.forBot().info(`Retrieved user by external user ID: ${externalUserId} -> ${user.id}`)

  // Add a message to the Botpress conversation
  // According to HITL interface docs: "Using the Botpress client, add a message to the Botpress conversation"
  const { message } = await client.createMessage({
    type: 'text',
    conversationId: conversation.id,
    userId: user.id,
    payload: {
      text: inboundMessage,
    },
    tags: {},
  })

  const response = {
    message,
    userId: user.id,
    conversationId: conversation.id,
  }

  return {
    status: 200,
    body: JSON.stringify(response),
  }
}
