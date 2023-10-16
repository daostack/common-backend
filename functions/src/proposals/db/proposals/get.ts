import { Proposal } from "../../../shared/interfaces";
import { ProposalsCollection } from "./ProposalsCollection";
import { ArgumentError, NotFoundError } from "../../../util/errors";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
} from "../../../util";

async function getProposal(
  proposalId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Proposal | never>;
async function getProposal(
  proposalId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Proposal | undefined>;
async function getProposal(
  proposalId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!proposalId) throw new ArgumentError("proposalId", proposalId);

  const proposal = await getOperation(
    dbConfig,
    ProposalsCollection.doc(proposalId)
  );

  if (throws === true) {
    if (proposal.exists) return proposal.data() as Proposal;
    else throw new NotFoundError(proposalId, "proposal");
  }

  return proposal?.data();
}

export { getProposal };
