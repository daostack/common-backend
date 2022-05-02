import { ProposalsCollection } from '../../proposals/db';
import { deleteProposal } from '../../proposals/business';
import { commonsDb } from '../db';
import { genericWhere } from '../../util/db/genericWhere';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';

export const deleteCommon = async (commonId: string) => {
    // Reveal if the common is really exists
    const common = await commonsDb.get(commonId);

    const proposals = await genericWhere<Proposal>(ProposalsCollection, { data: { args: { commonId } } })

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
