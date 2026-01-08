import { z, IntegrationDefinition } from '@botpress/sdk'
import { integrationName } from './package.json'
import hitl from './bp_modules/hitl'

export default new IntegrationDefinition({
  name: integrationName,
  version: '0.2.3',
  readme: 'hub.md',
  icon: 'icon.svg',
  configuration: {
    schema: z.object({
      hitlApiUrl: z.string().describe('The hitl api url. This is the url the botpress user sends messages to.'),
    }),
  },
  channels: {
    hitl: {
      conversation: {
        tags: {
          id: { title: 'Conversation ID', description: 'The ID of the conversation' },
        },
      },
      messages: {
        // this channel only supports text messages
        text: {
          schema: z.object({
            text: z.string(),
          }),
        },
      },
    },
  },
  user: {
    tags: {
      id: { title: 'User ID', description: 'The ID of the user' },
      hitlSessionId: { title: 'HITL Session ID', description: 'The ID of the HITL session' },
    },
  },
  entities: {
    ticket: {
      schema: z.object({}),
    },
  },
}).extend(hitl, (self) => ({
  entities: {
    hitlSession: self.entities.ticket,
  },
  channels: {
    hitl: {
      title: 'HITL',
      description: 'Human in the Loop channel',
      conversation: {
        tags: {
          id: {
            title: 'Conversation ID',
            description: 'The ID of the conversation',
          },
        },
      },
    },
  },
}))
