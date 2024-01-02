import { getDiscussionFeedItems } from "../../../commons/business/getFeedItems";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { CommonFeedSubcollection } from "../../../commons/db/commonFeed/CommonFeedSubcollection";
import { proposalsDb } from "../../../proposals/db/proposals";
import { ACTIONS, PROPOSAL_STATE } from "../../../shared/enums";
import {
  CommonMember,
  Discussion,
  Governance,
} from "../../../shared/interfaces";
import { hasPermission } from "../../../users/business";
import { DbOperationConfig } from "../../../util";
import { CommonError } from "../../../util/errors";
import { discussionDb } from "../../db";

export const executeDeleteDiscussion = async (
  discussion: Discussion,
  dbConfig: DbOperationConfig
) => {
  if (discussion.predefinedType) {
    throw new CommonError("Cannot delete predefined discussion", {
      discussion,
    });
  }

  if (discussion.proposalId) {
    const proposal = await proposalsDb.get(
      discussion.proposalId,
      true,
      dbConfig
    );
    if (
      proposal.state !== PROPOSAL_STATE.DISCUSSION &&
      proposal.state !== PROPOSAL_STATE.VOTING
    ) {
      throw new CommonError(
        "Cannot delete discussion for proposal that is not in discussion or voting state",
        {
          proposal,
        }
      );
    }
  }

  const commonFeedObjects = await getDiscussionFeedItems(discussion, dbConfig);

  await Promise.all([
    ...commonFeedObjects.map(([commonFeedObject, commonId]) =>
      commonFeedDb.deleteDocument(
        CommonFeedSubcollection(commonId).doc(commonFeedObject.id),
        dbConfig
      )
    ),
    discussionDb.deleteDiscussion(discussion.id),
  ]);
};

export const deleteDiscussion = async (
  discussion: Discussion,
  governance: Governance,
  commonMember: CommonMember,
  dbConfig: DbOperationConfig
) => {
  if (discussion.ownerId !== commonMember.userId) {
    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        action: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION,
      },
      true
    );
  }

  if (discussion.proposalId) {
    if (discussion.ownerId !== commonMember.userId) {
      hasPermission(
        {
          commonMember,
          circles: governance.circles,
          action: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL,
        },
        true
      );
    }
  }

  await executeDeleteDiscussion(discussion, dbConfig);
};
