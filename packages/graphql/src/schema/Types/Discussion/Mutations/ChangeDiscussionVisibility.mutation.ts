import { arg, extendType, idArg, nonNull } from 'nexus';
import { discussionService, authorizationService } from '@common/core';

export const ChangeDiscussionVisibilityMutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('changeDiscussionVisibility', {
      type: 'Discussion',
      args: {
        id: nonNull(
          idArg({
            description: 'The ID of the discussion to change its visibility'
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

        return authorizationService.discussions.canChangeVisibility(
          args.id,
          userId
        );
      },
      resolve: async (root, args, ctx) => {
        const userId = await ctx.getUserId();

        return discussionService.changeVisibility(args, userId);
      }
    });
  }
});
