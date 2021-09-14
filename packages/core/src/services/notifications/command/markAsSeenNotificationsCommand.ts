import { CommonError } from '@errors';
import { NotificationSeenStatus } from '@prisma/client';
import { prisma } from '@toolkits';
import * as z from 'zod';


const schema = z.object({
    ids: z.array(z.string().nonempty().uuid()),
});

export const markAsSeenNotificationsCommand = async (payload: z.infer<typeof schema>): Promise<void> => {
  // Validate the payload
  schema.parse(payload);

  const { ids } = payload;

  // Find the notification before the update
  const notifications = await prisma.notification.findMany({
    where: {
        id: {
            in: ids
        }
    }
  });

    // Check if all notifications are found
    if (notifications.length !== ids.length) {
        throw new CommonError(
          `Cannot update notifications because not all notifications were found. ` +
          `Found ${notifications.length}, Expected: ${ids.length}`
        );
      }

  // Update the notification's seen status
  await prisma.notification.updateMany({
    where: {
      id: {
          in: ids
      },
    },
    data: {
        seenStatus: NotificationSeenStatus.Seen
    }
  });
};