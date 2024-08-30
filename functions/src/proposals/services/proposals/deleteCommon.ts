import { Timestamp } from "firebase-admin/firestore";
import dayjs from "dayjs";
import { proposalsDb } from "../../db/proposals";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import { EVENT_TYPES, PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import { DeleteCommonArgs } from "../../../shared/schemas";
import {
  createEvent,
  DbOperationConfig,
  DbOperationType,
  genericWhere,
  runManagerTransaction,
} from "../../../util/db";
import { governanceDb } from "../../../governance/db";
import {
  DeleteCommon,
  ProposalResolutionType,
} from "../../../shared/interfaces";
import { CommonError } from "../../../util/errors";
import { commonsDb } from "../../../commons/db/common";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";

export const deleteCommon = async (payload: DeleteCommonArgs) => {
  const {
    commonId,
    proposerId,
    title,
    description,
    images,
    files,
    links,
    circleVisibility,
  } = payload;

  const governance = await governanceDb.get({ commonId }, true);

  const common = await commonsDb.get(commonId, true);

  if (common.balance.amount > 1)
    throw new CommonError("Cannot delete common with positive balance", {
      payload,
      balance: common.balance,
    });

  const activeProposals = await genericWhere(ProposalsCollection, {
    data: { args: { commonId } },
    state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
  });

  if (activeProposals.length)
    throw new CommonError("Cannot delete common with active proposals", {
      payload,
    });

  if (governance?.proposals?.DELETE_COMMON) {
    const {
      proposals: {
        DELETE_COMMON: { global, local, limitations },
      },
    } = governance;
    const deleteCommon = await runManagerTransaction(async (manager) => {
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
              title,
              description,
              images,
              files,
              links,
              circleVisibilityByCommon: {
                [commonId]: circleVisibility,
              },
            },
          },
          local,
          limitations,
          global,
          type: PROPOSALS.DELETE_COMMON,
          resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
        },
        dbConfig
      )) as DeleteCommon;
    });

    await createEvent({
      userId: proposerId,
      objectId: deleteCommon.id,
      type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED,
    });

    await createCommonFeedObject({
      type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED,
      objectId: deleteCommon.id,
    });

    return deleteCommon;
  } else {
    throw new CommonError("Governance definition not found", { payload });
  }
};
