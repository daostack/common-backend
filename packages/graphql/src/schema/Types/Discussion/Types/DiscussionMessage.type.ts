import { objectType } from 'nexus';

export const DiscussionMessageType = objectType({
  name: 'DiscussionMessage',
  definition(t) {
    t.implements('BaseEntity');

    t.nonNull.string('message');

    t.nonNull.field('type', {
      type: 'DiscussionMessageType'
    });

    t.nonNull.field('flag', {
      type: 'ReportFlag'
    });

    t.nonNull.string('userId');

    t.nonNull.string('discussionId');
  }
});