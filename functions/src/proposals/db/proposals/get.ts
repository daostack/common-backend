import { firestore } from 'firebase-admin';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from './ProposalsCollection';
import { ArgumentError, NotFoundError } from '../../../util/errors';


async function getProposal(proposalId: string, throws: true): Promise<Proposal | never>;
async function getProposal(proposalId: string, throws: false): Promise<Proposal | undefined>;
async function getProposal(proposalId: string, throws: boolean) {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const proposal = await ProposalsCollection
        .doc(proposalId)
        .get();

    if (throws === true) {
        if (proposal.exists) return proposal.data() as Proposal
        else throw new NotFoundError(proposalId, 'proposal');
    };

    return proposal?.data();
};


async function getProposalTransactional(transaction: firestore.Transaction, proposalId: string, throws: true): Promise<Proposal | never>;
async function getProposalTransactional(transaction: firestore.Transaction, proposalId: string, throws: false): Promise<Proposal | undefined>;
async function getProposalTransactional(transaction: firestore.Transaction, proposalId: string, throws: boolean) {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const proposal = await transaction.get(ProposalsCollection.doc(proposalId))

    if (throws === true) {
        if (proposal.exists) return proposal.data() as Proposal
        else throw new NotFoundError(proposalId, 'proposal');
    };

    return proposal?.data();
};




export { getProposal, getProposalTransactional }