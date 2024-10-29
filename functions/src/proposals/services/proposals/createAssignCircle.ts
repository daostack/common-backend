import { Timestamp } from "firebase-admin/firestore";
import dayjs from "dayjs";
import { EVENT_TYPES, PROPOSALS } from "../../../shared/enums";
import {
  createEvent,
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../../util/db";
import { proposalsDb } from "../../db/proposals";
import { governanceDb } from "../../../governance/db";
import { AssignCircleArgs } from "../../../shared/schemas";
import {
  AssignCircle,
  ProposalResolutionType,
} from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";

export const createAssignCircle = async (payload: AssignCircleArgs) => {
  const {
    commonId,
    proposerId,
    userId,
    title,
    description,
    images,
    files,
    links,
    circleId,
    circleVisibility,
  } = payload;

  const governance = await governanceDb.get({ commonId }, true);

  const commonMember = await CommonMembersSubcollectionDb.get(
    { userId: proposerId, commonId },
    true
  );

  const proposedCommonMember = await CommonMembersSubcollectionDb.get(
    { userId, commonId },
    true
  );

  const circlesDataProposer = generateCirclesDataForCommonMember(
    governance.circles,
    commonMember.circleIds
  );

  if (proposedCommonMember.circleIds.find((id) => id === circleId))
    throw new CommonError("circle already assigned to user", payload);

  if (
    circlesDataProposer?.allowedProposals?.ASSIGN_CIRCLE &&
    !circlesDataProposer.allowedProposals.ASSIGN_CIRCLE[circleId]
  )
    throw new ArgumentError("User cant propose assign of circle", {
      circleId,
      proposerId,
    });

  if (governance?.proposals?.ASSIGN_CIRCLE) {
    const proposalGovDefinition =
      governance?.proposals?.ASSIGN_CIRCLE[circleId];

    if (typeof proposalGovDefinition === "undefined")
      throw new CommonError("Governance definition not found", { payload });

    const { global, local, limitations } = proposalGovDefinition;

    const AssignCircle = await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      };
      return (await proposalsDb.add(
        {
          id: payload.id,
          discussionId: payload.discussionId,
          data: {
            votingExpiresOn: global.discussionDuration
              ? null
              : Timestamp.fromDate(
                  dayjs().add(global.votingDuration, "h").toDate()
                ),
            discussionExpiresOn: global.discussionDuration
              ? Timestamp.fromDate(
                  dayjs().add(global.discussionDuration, "h").toDate()
                )
              : null,
            args: {
              commonId,
              proposerId,
              userId,
              title,
              description,
              images,
              files,
              links,
              circleId,
              circleVisibilityByCommon: {
                [commonId]: circleVisibility,
              },
            },
          },
          type: PROPOSALS.ASSIGN_CIRCLE,
          global,
          local,
          limitations,
          resolutionType: ProposalResolutionType.IMMEDIATE,
        },
        dbConfig
      )) as AssignCircle;
    });

    await createEvent({
      userId: proposerId,
      objectId: AssignCircle.id,
      type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED,
    });

    await createCommonFeedObject({
      type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED,
      objectId: AssignCircle.id,
    });

    return AssignCircle;
  } else {
    throw new CommonError("Governance definition not found", { payload });
  }
};
