import { proposalsDb } from '../../proposals/db';
import { deleteProposal } from '../../proposals/business';
import { commonsDb } from '../db';

export const deleteCommon = async (commonId: string) => {
    // Reveal if the common is really exists
    const common = await commonsDb.get(commonId);

    // Find and delete all proposals for the common
    const proposals = await proposalsDb.getMany({ commonId });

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
