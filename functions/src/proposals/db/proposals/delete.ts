import { WriteResult } from 'firebase-admin/firestore';

import { ArgumentError } from '../../../util/errors';
import { ProposalsCollection } from './ProposalsCollection';

/**
 * Deletes proposal. Use carefully. If you want to cleanly delete the
 * proposal use `deleteProposal` from the proposal business folder
 *
 * @param proposalId - The id of the proposal we want to delete
 *
 * @throws { ArgumentError } - If the proposal ID is not provided
 */
export const deleteProposal = async (proposalId: string): Promise<WriteResult> => {
    if (!proposalId)
        throw new ArgumentError('proposalId');

    logger.notice(`Deleting proposal with ID: ${proposalId}`);

    return await ProposalsCollection
        .doc(proposalId)
        .delete();
};
