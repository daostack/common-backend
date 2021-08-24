import * as z from 'zod';
import { ReportFlag, Discussion, EventType } from '@prisma/client';

import { prisma } from '@toolkits';
import { NotFoundError } from '@errors';
import { eventService } from '@services';

const schema = z.object({
    id: z.string().nonempty().uuid(),

    flag: z.enum(Object.keys(ReportFlag) as [(keyof typeof ReportFlag)]),
});

export const changeDiscussionVisibilityCommand = async (payload: z.infer<typeof schema>): Promise<Discussion> => {
  // Validate the payload
  schema.parse(payload);

  const { id, flag } = payload;

  // Find the discussion before the update
  const discussionBefore = await prisma.discussion.findUnique({
    where: {
      id
    }
  });

  if (!discussionBefore) {
    throw new NotFoundError('Cannot find the discussion for update!', id);
  }

  // Update the discussion's visibility flag
  const discussionAfter = await prisma.discussion.update({
    where: {
      id
    },
    data: {
      flag
    },
  });

  // Create event about an updating of the discussion's visibility
  eventService.create({
    type: EventType.DiscussionVisibilityChanged,
    discussionId: id
  });

  // Return the updated discussion
  return discussionAfter;
};
