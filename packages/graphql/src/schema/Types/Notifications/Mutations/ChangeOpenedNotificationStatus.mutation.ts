import { mutationField, arg, inputObjectType, nonNull } from 'nexus';
import { authorizationService, notificationService } from '@common/core';

export const UpdateOpenedNotificationStatusInput = inputObjectType({
    name: 'UpdateOpenedNotificationStatusInput',
    definition(t) {
      t.nonNull.string('id');
  
      t.nonNull.field('seenStatus', {
        type: 'NotificationSeenStatus'
      });
    }
  });

export const ChangeOpenedNotificationStatusMutation = mutationField('changeOpenedNotificationStatus', {
  type: 'Notification',
  description: 'Changing opened notification to seen status: Done',
  args: {
    input: nonNull(
        arg({
        type: UpdateOpenedNotificationStatusInput
    }))
  },
  authorize: async (root, args, ctx) => {
    return authorizationService.can(await ctx.getUserId(), 'admin.notification.read');
  },
  resolve: (root, args) => {
    return notificationService.changeOpenedStatus(args.input);
  }
});
