import { recalculateUserCommonCounts } from "../../commons/business/recalculateUserCommonCounts";
import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { EVENT_TYPES } from "../../shared/enums";
import { DeleteCommon, IEvent } from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransactionBatch,
} from "../../util";
import { proposalsDb } from "../db/proposals";

export const onDeleteCommonProposalCompleted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  const proposal = (await proposalsDb.get(proposalId, true)) as DeleteCommon;
  const commonId = proposal.data.args.commonId;
  await Promise.all([decrementStreamCountForUsersOnCommonDelete(commonId)]);
};

const decrementStreamCountForUsersOnCommonDelete = async (commonId: string) => {
  const common = await commonsDb.get(commonId, true);
  const rootCommon =
    common.rootCommonId && common.rootCommonId !== common.id
      ? await commonsDb.get(common.rootCommonId, true)
      : common;
  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );
    await Promise.all(
      commonMembers.map(async (commonMember) => {
        await recalculateUserCommonCounts(
          {
            common: rootCommon,
            userId: commonMember.userId,
          },
          dbConfig
        );
      })
    );
  });
};
