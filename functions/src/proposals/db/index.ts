import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { IVote } from '../../shared/interfaces/IVote';
import { firestoreConverterOptions } from '../../shared/configs/firestoreConverterOptions';

import {
    addProposal,
    getProposal,
    getProposalTransactional,
    updateProposal,
    updateProposalTransactional,
    getProposals,
    deleteProposal,
} from './proposals';

import {
    addVote,
    getVote,
    updateVote,
    getAllProposalVotes,
    deleteVote,
} from './votes';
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

export const VotesCollection = db.collection(COLLECTIONS.Votes).withConverter(firestoreConverterOptions<IVote>());

export const proposalsDb = {
    add: addProposal,
    get: getProposal,
    getMany: getProposals,
    update: updateProposal,
    delete: deleteProposal,

    transactional: {
        get: getProposalTransactional,
        update: updateProposalTransactional,
    },
};

export const votesDb = {
    add: addVote,
    get: getVote,
    update: updateVote,
    getMany: getAllProposalVotes,
    delete: deleteVote,
};
