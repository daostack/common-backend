import { extendType } from 'nexus';
import { prisma } from '@common/core';

export const DiscussionReportExtension = extendType({
  type: 'Discussion',
  definition(t) {
    t.nonNull.list.field('reports', {
      type: 'Report',
      resolve: (root) => {
        return prisma.report
          .findMany({
            where: {
              discussionId: root.id
            }
          });
      }
    });
  }
});