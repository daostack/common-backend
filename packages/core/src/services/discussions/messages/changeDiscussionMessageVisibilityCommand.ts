import * as z from 'zod';
import { ReportFlag, ReportFor, ReportType, DiscussionMessage, EventType } from '@prisma/client';

import { prisma } from '@toolkits';
import { NotFoundError } from '@errors';
import { eventService } from '@services';

const schema = z.object({
    id: z.string().nonempty().uuid(),

    flag: z.enum(Object.keys(ReportFlag) as [(keyof typeof ReportFlag)]),
});

export const changeDiscussionMessageVisibilityCommand = async (payload: z.infer<typeof schema>, userId: string): Promise<DiscussionMessage> => {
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

  const commonWithId = await prisma.discussionMessage
    .findUnique({
      where: {
        id: discussionMessageAfter.id
      }
    })
    .discussion()
    .common({
      select: {
        id: true
      }
    });

  if (!commonWithId) {
    throw new NotFoundError('Cannot find the common which the discussion message is related to. messageId: ', discussionMessageAfter.id);
  }

  // Save a record about who is changing the discussion message visibility
  await prisma.report.create({
    data: {
      messageId: discussionMessageAfter.id,
      for: [ReportFor.Spam],
      type: ReportType.MessageReport,
      commonId: commonWithId.id,
      reporterId: userId,
      note: 'The report is auto-created to save who\'s changed the discussion message visibility.'
    }
  });

  // Create event about updating of discussion message visibility
  eventService.create({
    type: EventType.DiscussionMessageVisibilityChanged,
    discussionId: id
  });

  // Return the updated discussion message
  return discussionMessageAfter;
};
