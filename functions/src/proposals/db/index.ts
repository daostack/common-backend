import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IProposal } from '../../shared/interfaces/IProposal';
import { IVote } from '../../shared/interfaces/IVote';
import { firestoreConverterOptions } from '../../shared/configs/firestoreConverterOptions';

import {
    addProposal,
    getProposal,
    getProposalTransactional,
    updateProposal,
    updateProposalTransactional,
    getFundingRequest,
    getJoinRequest,
    getProposals,
    deleteProposal,
} from './proposals';
import {
    addVote,
    getVote,
    getAllProposalVotes,
    deleteVote,
} from './votes';

export const ProposalsCollection = db
                                .collection(COLLECTIONS.Proposals)
                                .withConverter(firestoreConverterOptions<IProposal>());

export const VotesCollection = db
                                .collection(COLLECTIONS.Votes)
                                .withConverter(firestoreConverterOptions<IVote>());
export const proposalsDb = {
    add: addProposal,
    get: getProposal,
    getFunding: getFundingRequest,
    getJoin: getJoinRequest,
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
    getMany: getAllProposalVotes,
  
    delete: deleteVote,
};
