import { extendType, idArg, nonNull } from 'nexus';
import { prisma } from '@common/core';

export const GetDiscussionMessageQuery = extendType({
  type: 'Query',
  definition(t) {
    t.field('discussionMessage', {
      type: 'DiscussionMessage',
      args: {
        id: nonNull(idArg())
      },
      resolve: (root, args) => {
        return prisma.discussionMessage.findUnique({
          where: {
            id: args.id
          }
        });
      }
    });
  }
});