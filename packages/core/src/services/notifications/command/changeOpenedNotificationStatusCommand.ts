import { NotFoundError } from '@errors';
import { Notification, NotificationSeenStatus } from '@prisma/client';
import { prisma } from '@toolkits';
import * as z from 'zod';


const schema = z.object({
    id: z.string().nonempty().uuid(),

    seenStatus: z.enum(Object.keys(NotificationSeenStatus) as [(keyof typeof NotificationSeenStatus)]),
});

export const changeOpenedNotificationStatusCommand = async (payload: z.infer<typeof schema>): Promise<Notification> => {
  // Validate the payload
  schema.parse(payload);

  const { id, seenStatus } = payload;

  // Find the notification before the update
  const notificationBefore = await prisma.notification.findUnique({
    where: {
      id
    }
  });

  if (!notificationBefore) {
    throw new NotFoundError('Cannot find the notification for update!', id);
  }

  // Update the notification's seen status
  const notificationAfter = await prisma.notification.update({
    where: {
      id
    },
    data: {
      seenStatus
    },
  });

  // Return the updated notification
  return notificationAfter;
};