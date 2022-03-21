import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { SharedOmit } from '../../../shared/types/SharedOmit';
import { BaseEntity } from '../../../shared/types/BaseEntity';
import { IProposal } from '../../../shared/interfaces/IProposal';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';

import { ProposalsCollection } from '../';

type OmittedProposalCreationProperties = BaseEntity
                                        | 'votes'
                                        | 'state'
                                        | 'paymentState'
                                        | 'votesFor'
                                        | 'votesAgainst'
                                        | 'votesAbstained';

/**
 * Prepares the passed proposal for saving and saves it. Please note that
 * there is *no* validation being done here
 *
 * @param proposal - the proposal to be saved
 */
export const addProposal = async (
    proposal: SharedOmit<
        IProposal,
        OmittedProposalCreationProperties
    >
): Promise<IProposal> => {
    const proposalDoc: IProposal = {
        id: v4(),

        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),

        votes: [],
        votesFor: 0,
        votesAgainst: 0,
        votesAbstained: 0,

        state: 'countdown',

        ...(
            (proposal.type === PROPOSAL_TYPES.FUNDING_REQUEST)
            && {
                paymentState: 'notRelevant',
            }
        ),

        ...(proposal as IProposal),
    };

    if(process.env.NODE_ENV === 'test')
        proposalDoc['testCreated'] = true;

    await ProposalsCollection
        .doc(proposalDoc.id)
        .set(proposalDoc);

    return proposalDoc;
};
