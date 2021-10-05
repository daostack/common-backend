import { mutationField, inputObjectType, nonNull } from 'nexus';
import { ReportType } from '@prisma/client';

import { reportService, CommonError } from '@common/core';

export const CreateReportInput = inputObjectType({
  name: 'CreateReportInput',
  definition(t) {
    t.uuid('messageId');
    t.uuid('proposalId');
    t.uuid('discussionId');

    t.nonNull.string('note');

    t.nonNull.field('type', {
      type: 'ReportType'
    });

    t.nonNull.list.nonNull.field('for', {
      type: 'ReportFor'
    });
  }
});

export const CreateReportMutation = mutationField('createReport', {
  type: nonNull('Report'),
  args: {
    input: nonNull(CreateReportInput)
  },
  // @ts-ignore
  resolve: async (root, args, ctx) => {
    const userId = await ctx.getUserId();

    if (args.input.type === ReportType.MessageReport) {
      if (!args.input.messageId) {
        throw new CommonError('Cannot create message report without message ID!');
      }

      if (args.input.proposalId || args.input.discussionId) {
        throw new CommonError('Cannot create message report when there are some other IDs present!');
      }
    }

    if (args.input.type === ReportType.ProposalReport) {
      if (!args.input.proposalId) {
        throw new CommonError('Cannot create proposal report without proposal ID!');
      }

      if (args.input.messageId || args.input.discussionId) {
        throw new CommonError('Cannot create proposal report when there are some other IDs present!');
      }
    }

    if (args.input.type === ReportType.DiscussionReport) {
      if (!args.input.discussionId) {
        throw new CommonError('Cannot create discussion report without discussion ID!');
      }

      if (args.input.messageId || args.input.proposalId) {
        throw new CommonError('Cannot create discussion report when there are some other IDs present!');
      }
    }

    return reportService.create({
      ...args.input,
      reporterId: userId
    });
  }
});