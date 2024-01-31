import {
  DbOperationType,
  TransactionManagerOperationConfig,
  createEvent,
  genericWhereQuery,
  runManagerTransaction,
  updateOperation,
  whereOperation,
} from "../../../util";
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
  Governance,
  CommonMember,
} from "../../../shared/interfaces";
import { AlreadyExistsError, CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { addCommonMember } from "../../../commons/business";
import { validateGov } from "../../../commons/business/validateGov";
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection";
import { AssignCircleActionArgs } from "../../../shared/schemas";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const assignCircleToMemberActionInternal = async (
  args: {
    commonId: string;
    governance: Governance;
    member: CommonMember;
    circleId: string;
    project?: Common;
    projectGovernance?: Governance;
    projectCircleIds?: string[];
  },
  dbConfig: TransactionManagerOperationConfig,
  proposalId?: string
) => {
  const {
    commonId,
    governance,
    member: commonMember,
    circleId,
    project,
    projectGovernance,
    projectCircleIds,
  } = args;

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
    ...new Set([...commonMember.circleIds, circleId]),
  ]);

  await updateOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(commonMember.id),
    {
      circleIds: Object.values(circles.map),
    }
  );

  if (project && projectGovernance?.circles[0]) {
    const projectCirclesToAdd = new Set([
      ...(projectCircleIds ?? []),
      projectGovernance.circles[0].id,
    ]);
    try {
      await addCommonMember(
        project,
        projectGovernance,
        commonMember.userId,
        [...projectCirclesToAdd],
        true,
        dbConfig
      );
    } catch (e) {
      if (!(e instanceof AlreadyExistsError)) {
        throw e;
      }
    }
  }
};

export const assignCircleToMemberAction = async (
  args: AssignCircleActionArgs,
  dbConfig: TransactionManagerOperationConfig,
  proposalId?: string
) => {
  const { circleId, commonId, userId } = args;

  const common = validateGov(
    await commonsDb.get(commonId, true, dbConfig),
    true
  );

  const member = await CommonMembersSubcollectionDb.get(
    { commonId, userId },
    true,
    dbConfig
  );

  const governance = await governanceDb.get(
    { governanceId: common?.governanceId },
    true,
    dbConfig
  );

  const subCommon = await whereOperation(
    dbConfig,
    genericWhereQuery<Common>(
      CommonsCollection,
      {
        directParent: { circleId },
      },
      {}
    )
  ).then((res) => res.docs[0]?.data());

  const subCommonGovernance = subCommon
    ? await governanceDb.get({ commonId: subCommon.id }, false, dbConfig)
    : undefined;

  return assignCircleToMemberActionInternal(
    {
      commonId: common.id,
      governance,
      member,
      circleId,
      project: subCommon,
      projectGovernance: subCommonGovernance,
    },
    dbConfig,
    proposalId
  );
};

export const executeAssignCircleToMemberProposal = async (
  proposalId: string
) => {
  logger.notice("trying to assign circle to member", { proposalId });

  try {
    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        type: DbOperationType.TransactionManager,
        manager,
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

      await assignCircleToMemberAction(args, dbConfig, proposalId);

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
