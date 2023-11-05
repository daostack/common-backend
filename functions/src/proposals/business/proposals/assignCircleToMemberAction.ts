import { db } from "../../../settings";
import { DbOperationType, createEvent, genericWhere } from "../../../util";
import { EVENT_TYPES, PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals";
import { commonsDb } from "../../../commons/db/common";
import { CommonsCollection } from "../../../commons/db/common/CommonsCollection";
import { governanceDb } from "../../../governance/db";
import {
  AssignCircle,
  Proposal,
  Vote,
  Common,
  CirclesMap,
} from "../../../shared/interfaces";
import { CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { addCommonMember } from "../../../commons/business";
import { validateGov } from "../../../commons/business/validateGov";
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection";
import { AssignCircleActionArgs } from "../../../shared/schemas";
import { Transaction } from "firebase-admin/firestore";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const assignCircleToMemberAction = async (
  args: AssignCircleActionArgs,
  transaction: Transaction,
  proposalId?: string
) => {
  const { circleId, commonId, userId } = args;

  const dbConfig = {
    type: DbOperationType.Transaction,
    transaction,
  } as const;

  const common = validateGov(
    await commonsDb.get(commonId, true, dbConfig),
    true
  );

  const commonMember = await CommonMembersSubcollectionDb.get(
    { commonId, userId },
    true,
    dbConfig
  );

  const governance = await governanceDb.get(
    { governanceId: common?.governanceId },
    true,
    dbConfig
  );

  findGovCircleWithIndex(governance.circles, circleId);

  if (proposalId) {
    let proposalsVotedOn: {
      countdownProposal: Proposal;
      vote: Vote;
      circles: CirclesMap;
    }[] = [];

    proposalsVotedOn = await resetVoteForUserOnProposals({
      proposalId,
      commonId,
      commonMember,
      transaction,
    });

    if (proposalsVotedOn.length) {
      await Promise.all(
        proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
          await createEvent(
            {
              type: EVENT_TYPES.PROCESS_VOTE,
              objectIds: [vote.id, countdownProposal.id],
              userId: vote.voterId,
            },
            dbConfig
          );
        })
      );
    }
  }

  const { circles } = generateCirclesDataForCommonMember(governance.circles, [
    ...new Set([...commonMember.circleIds, circleId]),
  ]);

  transaction.update(
    CommonMembersSubcollection(commonId).doc(commonMember.id),
    {
      circleIds: Object.values(circles.map),
    }
  );

  const subCommon = await genericWhere<Common>(CommonsCollection, {
    directParent: { circleId },
  });

  if (subCommon.length) {
    const subCommonGovernance = await governanceDb.get(
      { commonId: subCommon[0].id },
      false
    );
    if (subCommonGovernance && subCommonGovernance.circles[0])
      await addCommonMember(
        subCommon[0],
        subCommonGovernance,
        userId,
        [subCommonGovernance.circles[0].id],
        true
      );
  }
};

export const executeAssignCircleToMemberProposal = async (
  proposalId: string
) => {
  logger.notice("trying to assign circle to member", { proposalId });

  try {
    await db.runTransaction(async (transaction) => {
      const dbConfig = {
        type: DbOperationType.Transaction,
        transaction,
      } as const;

      const proposal = (await proposalsDb.get(
        proposalId,
        true,
        dbConfig
      )) as AssignCircle;

      const {
        type,
        state,
        data: { args },
      } = proposal;

      if (type !== PROPOSALS.ASSIGN_CIRCLE)
        throw new CommonError("Wrong proposal type", { proposalId, proposal });
      if (state !== PROPOSAL_STATE.PASSED)
        throw new CommonError("Proposal is not in passed state", {
          proposalId,
          proposal,
        });

      await assignCircleToMemberAction(args, transaction, proposalId);

      await proposalsDb.update(
        proposal.id,
        {
          state: PROPOSAL_STATE.COMPLETED,
        },
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED,
          objectId: args.commonId,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );
    });
  } catch (e) {
    logger.error("Failed to assign a new circle", { proposalId, error: e });
    await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });

    return;
  }
};
