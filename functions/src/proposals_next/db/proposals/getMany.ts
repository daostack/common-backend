import { IProposal } from '../../../shared/interfaces/IProposal';
import { IGetProposalsOptions } from '../../../shared/interfaces/IGetProposalsOptions'
import { CommonError } from '../../../util/errors';
import { ProposalsCollection } from '../';

/**
 * Returns array of all votes casted to the proposal
 *
 * @param options - List of params that all of the returned proposal must match
 */
export const getProposals = async (options: IGetProposalsOptions): Promise<IProposal[]> => {
    let proposalsQuery: any = ProposalsCollection;

    const {
        state,
        paymentState,
        type,
        proposerId,
        commonId,
        fundingState,
        fundingProcessStage,
        ids,
        first,
        last,
        after,
    } = options;

    // Sorting and paging
    switch(true) {
        case !!state:
            proposalsQuery = proposalsQuery.where(
                'state',
                (typeof state === 'string')
                    ? '=='
                    : 'in',
                state,
            ); break;
        case !!paymentState:
            proposalsQuery = proposalsQuery.where(
                'paymentState',
                (typeof paymentState === 'string')
                    ? '=='
                    : 'in',
                state,
            ); break;
        case !!type:
            proposalsQuery = proposalsQuery.where('type', '==', type); break;
        case !!proposerId:
            proposalsQuery = proposalsQuery.where('proposerId', '==', proposerId); break;
        case !!commonId:
            proposalsQuery = proposalsQuery.where('commonId', '==', commonId); break;
        case !!fundingState:
            proposalsQuery = proposalsQuery.where('fundingState', '==', fundingState); break;
        case !!fundingProcessStage:
            proposalsQuery = proposalsQuery.where('fundingProcessStage', '==', fundingProcessStage); break;
        case !!ids:
            proposalsQuery = proposalsQuery.where('id', 'in', ids); break;
        case (!!first || !!last):
            if (first && last)
                throw new CommonError('Only first or only last can be selected, not both!');

            if (first)
                proposalsQuery = proposalsQuery
                    .orderBy('createdAt', 'asc')
                    .limit(first);
            
            if (last)
                proposalsQuery = proposalsQuery
                    .orderBy('createdAt', 'desc')
                    .limit(last);
            
            if (after && after > 0)
                proposalsQuery = proposalsQuery
                    .offset(after);
            
            break;
        
    }

    return (await proposalsQuery.get()).docs.map(x => x.data());
};
