import { ArgumentError } from "../../../util/errors";
import { ProposalsCollection } from "./ProposalsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
} from "../../../util";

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

  logger.notice(`Deleting proposal with ID: ${proposalId}`);

  return await deleteOperation(dbConfig, ProposalsCollection.doc(proposalId));
};
