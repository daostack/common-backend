import { objectType } from 'nexus';

export const ReportType = objectType({
  name: 'Report',
  definition(t) {
    t.implements('BaseEntity');

    t.nonNull.field('status', {
      type: 'ReportStatus',
      description: 'The current status of the report'
    });

    t.nonNull.list.nonNull.field('for', {
      type: 'ReportFor',
      description: 'The Types of violation that this report is for'
    });

    t.field('action', {
      type: 'ReportAction',
      description: 'The type of action that this done after the report review'
    });

    t.field('reviewAuthority', {
      type: 'ReportAuditor'
    });

    t.nonNull.field('type', {
      type: 'ReportType',
      description: 'The type of the report'
    });

    t.nonNull.string('note', {
      description: 'The note that the report has left for the content'
    });

    t.date('reviewedOn', {
      description: 'The date on which the report was last reviewed if reviewed'
    });
  }
});