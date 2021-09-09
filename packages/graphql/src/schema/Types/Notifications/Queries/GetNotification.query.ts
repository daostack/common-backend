import { queryField, arg } from 'nexus';
import { authorizationService, prisma } from '@common/core';

export const GetNotificationQuery = queryField('notification', {
  type: 'Notification',
  description: 'Notification that corresponds a provided id and readable only by the admin',
  args: {
    where: arg({
        type: 'NotificationWhereUniqueInput'
    })
  },
  authorize: async (root, args, ctx) => {
    return authorizationService.can(await ctx.getUserId(), 'admin.notification.read');
  },
  resolve: (root, args) => {
    return prisma.notification.findUnique({ where: args.where });
  }
});
