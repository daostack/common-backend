import { proposalDb } from '../../proposals/database';
import { deleteProposal } from '../../proposals/business/deleteProposal';
import { commonsDb } from '../db';

export const deleteCommon = async (commonId: string) => {
    // Reveal if the common is really exists
    const common = await commonsDb.get(commonId);

    // Find and delete all proposals for the common
    const proposals = await proposalDb.getMany({ commonId });

    await Promise.all(
        proposals.map(async proposal => await deleteProposal(proposal))
    );

    await commonsDb.delete(commonId);

    // Everything is deleted. Log success
    logger.info(
        'Common and related entities are successfully deleted!',
        {
            common,
            proposals,
        }
    );
};
