import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from './ProposalsCollection';
import { ArgumentError, NotFoundError } from '../../../util/errors';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


async function getProposal(proposalId: string, throws: true, manager?: TransactionManager): Promise<Proposal | never>;
async function getProposal(proposalId: string, throws: false, manager?: TransactionManager): Promise<Proposal | undefined>;
async function getProposal(proposalId: string, throws: boolean, manager?: TransactionManager) {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const proposal = manager ? 
    await manager.get(ProposalsCollection
        .doc(proposalId)) : 
    await ProposalsCollection
        .doc(proposalId)
        .get();

    if (throws === true) {
        if (proposal.exists) return proposal.data() as Proposal
        else throw new NotFoundError(proposalId, 'proposal');
    };

    return proposal?.data();
};

export { getProposal }