import { canChangeDiscussionSubscription } from './discussions/canChangeDiscussionSubscription';
import { canChangeDiscussionMessageVisibility } from './discussions/canChangeDiscussionMessageVisibility';
import { canSeeCommonReports } from './reports/canSeeCommonReports';
import { canSeeMessageReports } from './reports/canSeeMessageReports';
import { canActOnReport } from './reports/canActOnReport';

import { userCan } from './userCan';
import { canUpdateCommon } from './common/canUpdateCommon';
import { canChangeProposalVisibility } from './proposals/canChangeProposalVisibility';

export const authorizationService = {
  discussions: {
    canChangeSubscription: canChangeDiscussionSubscription,
    canChangeMessageVisibility: canChangeDiscussionMessageVisibility
  },
  reports: {
    canActOnReport: canActOnReport,
    canSeeCommonReports: canSeeCommonReports,
    canSeeMessageReports: canSeeMessageReports
  },
  common: {
    canUpdate: canUpdateCommon
  },
  proposals: {
    canChangeVisibility: canChangeProposalVisibility
  },

  can: userCan
};