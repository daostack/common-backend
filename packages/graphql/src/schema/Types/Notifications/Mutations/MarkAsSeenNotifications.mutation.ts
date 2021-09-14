import { mutationField, arg, nonNull } from 'nexus';
import { authorizationService, notificationService } from '@common/core';
import { EntitiesIdsInput } from '../../../Shared/Inputs/EntitiesIds.input';

export const MarkAsSeenNotificationsMutation = mutationField('markAsSeenNotifications', {
  type: 'Void',
  description: 'Changing seen status of notifications to Seen',
  args: {
    input: nonNull(
        arg({
        type: EntitiesIdsInput
    }))
  },
  authorize: async (root, args, ctx) => {
    return authorizationService.can(await ctx.getUserId(), 'admin.notification.read');
  },
  resolve: (root, args) => {
    return notificationService.markAsSeen(args.input as any);
  }
});
