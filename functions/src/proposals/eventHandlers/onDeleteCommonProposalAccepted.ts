import { db } from "../../settings";
import { EVENT_TYPES, PROPOSAL_STATE } from "../../shared/enums";
import { DeleteCommon, IEvent } from "../../shared/interfaces";
import { DbOperationType, createEvent, runManagerTransaction } from "../../util";
import { deleteCommon } from "../business";
import { proposalsDb } from "../db/proposals";

export const onDeleteCommonProposalAccepted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    } as const;

    const proposal = (await proposalsDb.get(
      proposalId,
      true,
      dbConfig
    )) as DeleteCommon;

    try {
      await deleteCommon(
        {
          commonId: proposal.data.args.commonId,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );

      await proposalsDb.update(
        proposal.id,
        {
          state: PROPOSAL_STATE.COMPLETED,
        },
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED,
          objectId: proposal.id,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );
    } catch (error) {
      logger.notice("Failed to delete common", { proposalId, error });
      await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });
    }
  });
};
