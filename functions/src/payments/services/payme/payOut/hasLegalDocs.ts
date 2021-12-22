import { proposalDb } from '../../../../proposals/database';

export const hasLegalDocs = async (proposalID: string): Promise<boolean> =>
    (await proposalDb.getProposal(proposalID)).hasLegalDocs;
