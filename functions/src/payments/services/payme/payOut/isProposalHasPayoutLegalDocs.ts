import { proposalDb } from '../../../../proposals/database';

export const isProposalHasPayoutLegalDocs = async (proposalID: string) => ({
    hasLegalDocs: (await proposalDb.getProposal(proposalID)).hasLegalDocs
});
