import { arg, extendType, idArg, nonNull } from 'nexus';
import { proposalService, authorizationService } from '@common/core';

export const ChangeProposalVisibilityMutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('changeProposalVisibility', {
      type: 'Proposal',
      args: {
        id: nonNull(
          idArg({
            description: 'The ID of the proposal to change its visibility'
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

        return authorizationService.proposals.canChangeVisibility(
          args.id,
          userId
        );
      },
      resolve: async (root, args, ctx) => {
        const userId = await ctx.getUserId();

        return proposalService.changeVisibility(args, userId);
      }
    });
  }
});
