import { commonFeedDb } from "../../../commons/db/commonFeed";
import { proposalsDb } from "../../../proposals/db/proposals";
import { ACTIONS, PROPOSAL_STATE } from "../../../shared/enums";
import {
  CommonMember,
  Discussion,
  Governance,
} from "../../../shared/interfaces";
import { hasPermission } from "../../../users/business";
import { CommonError } from "../../../util/errors";
import { discussionDb } from "../../db";

export const deleteDiscussion = async (
  discussion: Discussion,
  governance: Governance,
  commonMember: CommonMember
) => {
  if (discussion.predefinedType) {
    throw new CommonError("Cannot delete predefined discussion", {
      discussion,
    });
  }

  if (discussion.ownerId !== commonMember.userId) {
    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        key: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION,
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
          key: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL,
        },
        true
      );
    }

    const proposal = await proposalsDb.get(discussion.proposalId, true);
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

  await Promise.all([
    commonFeedDb.delete(
      discussion.proposalId || discussion.id,
      discussion.commonId,
      discussion.id
    ),
    discussionDb.deleteDiscussion(discussion.id),
  ]);
};
