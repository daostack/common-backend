import { arg, extendType, idArg, nonNull } from 'nexus';
import { discussionService, authorizationService } from '@common/core';

export const ChangeDiscussionMessageVisibilityMutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('changeDiscussionMessageVisibility', {
      type: 'DiscussionMessage',
      args: {
        id: nonNull(
          idArg({
            description: 'The ID of the discussion message to change its visibility'
          })
        ),
        flag: nonNull(
          arg({
            type: 'ReportFlag',
            description: 'The new report flag value'
          })
        )
      },
      authorize: async (root, args, ctx) => {
        const userId = await ctx.getUserId();

        return authorizationService.discussions.canChangeMessageVisibility(
          args.id,
          userId
        );
      },
      resolve: async (root, args, ctx) => {
        const userId = await ctx.getUserId();

        return discussionService.messages.changeVisibility(args, userId);
      }
    });
  }
});