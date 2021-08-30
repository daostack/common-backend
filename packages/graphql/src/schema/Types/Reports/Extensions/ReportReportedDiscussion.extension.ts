import { extendType } from 'nexus';
import { prisma } from '@common/core';

export const ReportReportedDiscussionExtension = extendType({
  type: 'Report',
  definition(t) {
    t.uuid('discussionId');

    t.field('discussion', {
      type: 'Discussion',
      resolve: async (root) => {
        return (await prisma.report
          .findUnique({
            where: {
              id: root.id
            }
          })
          .discussion())!;
      }
    });
  }
});