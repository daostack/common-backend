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
import { RemoveCircleArgs } from "../../../shared/schemas";
import {
  ProposalResolutionType,
  RemoveCircle,
} from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";

export const createRemoveCircle = async (payload: RemoveCircleArgs) => {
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

  if (!proposedCommonMember.circleIds.find((id) => id === circleId))
    throw new CommonError("user is not in the circle", payload);

  if (
    circlesDataProposer?.allowedProposals?.REMOVE_CIRCLE &&
    !circlesDataProposer.allowedProposals.REMOVE_CIRCLE[circleId]
  )
    throw new ArgumentError("User cant propose removal of circle", {
      circleId,
      proposerId,
    });

  if (governance?.proposals?.REMOVE_CIRCLE) {
    const proposalGovDefinition =
      governance?.proposals?.REMOVE_CIRCLE[circleId];

    if (typeof proposalGovDefinition === "undefined")
      throw new CommonError("Governance definition not found", { payload });

    const { global, local, limitations } = proposalGovDefinition;

    const RemoveCircle = await runManagerTransaction(async (manager) => {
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
          type: PROPOSALS.REMOVE_CIRCLE,
          global,
          local,
          limitations,
          resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
        },
        dbConfig
      )) as RemoveCircle;
    });

    await createEvent({
      userId: proposerId,
      objectId: RemoveCircle.id,
      type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED,
    });

    await createCommonFeedObject({
      type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED,
      objectId: RemoveCircle.id,
    });

    return RemoveCircle;
  } else {
    throw new CommonError("Governance definition not found", { payload });
  }
};
