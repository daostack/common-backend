import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';

import {
    addProposal,
    getProposal,
    getProposalTransactional,
    updateProposal,
    updateProposalTransactional,
    deleteProposal,
} from './proposals';


import { RecursivePartial } from '../../shared/utils/RecursivePartial';


export const ProposalsCollection = db.collection(COLLECTIONS.Proposals)
    .withConverter<Proposal>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Proposal {
            return snapshot.data() as Proposal;
        },

        toFirestore(object: RecursivePartial<Proposal>): FirebaseFirestore.DocumentData {
            return object;
        }
    });

export const proposalsDb = {
    add: addProposal,
    get: getProposal,
    update: updateProposal,
    delete: deleteProposal,

    transactional: {
        get: getProposalTransactional,
        update: updateProposalTransactional,
    },
};
