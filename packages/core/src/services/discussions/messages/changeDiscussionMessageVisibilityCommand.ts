import * as z from 'zod';
import { ReportFlag, DiscussionMessage, EventType } from '@prisma/client';

import { prisma } from '@toolkits';
import { NotFoundError } from '@errors';
import { eventService } from '@services';

const schema = z.object({
    id: z.string().nonempty().uuid(),

    flag: z.enum(Object.keys(ReportFlag) as [(keyof typeof ReportFlag)]),
});

export const changeDiscussionMessageVisibilityCommand = async (payload: z.infer<typeof schema>): Promise<DiscussionMessage> => {
  // Validate the payload
  schema.parse(payload);

  const { id, flag } = payload;

  // Find the discussion message before the update
  const discussionMessageBefore = await prisma.discussionMessage.findUnique({
    where: {
      id
    }
  });

  if (!discussionMessageBefore) {
    throw new NotFoundError('Cannot find the discussion message for update!', id);
  }

  // Update the discussion message visibility flag
  const discussionMessageAfter = await prisma.discussionMessage.update({
    where: {
      id
    },
    data: {
      flag
    },
  });

  // Create event about updating of discussion message visibility
  eventService.create({
    type: 'DiscussionMessageVisibilityChanged', // TODO: revise creating/using of new event types
    discussionId: id
  });

  // Return the updated discussion message
  return discussionMessageAfter;
};
