import { ArgumentError } from "../../../util/errors";
import { ProposalsCollection } from "./ProposalsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  updateOperation,
} from "../../../util";
import { EVENT_TYPES } from "../../../shared/enums";
import { Timestamp } from "firebase-admin/firestore";

/**
 * Deletes proposal. Use carefully. If you want to cleanly delete the
 * proposal use `deleteProposal` from the proposal business folder
 *
 * @param proposalId - The id of the proposal we want to delete
 *
 * @throws { ArgumentError } - If the proposal ID is not provided
 */
export const deleteProposal = async (
  proposalId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!proposalId) throw new ArgumentError("proposalId");

  logger.notice(`Soft deleting proposal with ID: ${proposalId}`);

  await updateOperation(dbConfig, ProposalsCollection.doc(proposalId), {
    isDeleted: true,
    deletedAt: Timestamp.now(),
  });

  /**
   * IMPORTANT: The event handler for this event assumes that the proposal
   * is soft deleted. If you want to hard delete the proposal, you need to
   * change the event handler as well.
   */
  await createEvent(
    {
      type: EVENT_TYPES.PROPOSAL_DELETED,
      objectId: proposalId,
    },
    dbConfig
  );
};
