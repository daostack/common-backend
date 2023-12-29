import { db } from "../../../settings";
import { DbOperationType, createEvent } from "../../../util/db";
import { EVENT_TYPES, PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals";
import { commonsDb } from "../../../commons/db/common";
import { governanceDb } from "../../../governance/db";
import {
  RemoveCircle,
  Proposal,
  Vote,
  CirclesMap,
} from "../../../shared/interfaces";
import { CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { validateGov } from "../../../commons/business/validateGov";
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection";
import { RemoveCircleActionArgs } from "../../../shared/schemas";
import { Transaction } from "firebase-admin/firestore";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const removeCircleFromMemberAction = async (
  args: RemoveCircleActionArgs,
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

  if (commonMember.circleIds.length === 1)
    throw "Unable to leave last circle, leave common instead.";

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

    proposalsVotedOn = await resetVoteForUserOnProposals(
      {
        proposalId,
        commonId,
        commonMember,
      },
      dbConfig
    );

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
    ...new Set([...commonMember.circleIds.filter((id) => id !== circleId)]),
  ]);

  transaction.update(
    CommonMembersSubcollection(commonId).doc(commonMember.id),
    {
      circleIds: Object.values(circles.map),
    }
  );

  await createEvent(
    {
      type: EVENT_TYPES.USER_LEFT_CIRCLE,
      objectIds: [commonId, commonMember.id, circleId],
      userId,
    },
    dbConfig
  );
};

export const executeRemoveCircleFromMemberProposal = async (
  proposalId: string
) => {
  logger.notice("trying to remove circle to member", { proposalId });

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
      )) as RemoveCircle;

      const {
        type,
        state,
        data: { args },
      } = proposal;

      if (type !== PROPOSALS.REMOVE_CIRCLE)
        throw new CommonError("Wrong proposal type", { proposalId, proposal });
      if (state !== PROPOSAL_STATE.PASSED)
        throw new CommonError("Proposal is not in passed state", {
          proposalId,
          proposal,
        });

      await removeCircleFromMemberAction(args, transaction, proposalId);

      await proposalsDb.update(
        proposal.id,
        {
          state: PROPOSAL_STATE.COMPLETED,
        },
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED,
          objectId: proposal.data.args.commonId,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );
    });
  } catch (e) {
    logger.error("Failed to remove a new circle", { proposalId, error: e });
    await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });

    return;
  }
};
