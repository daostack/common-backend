import {
    createJoinProposal,
    createFundingProposal,
} from './proposals';
import {
    createVote,
    deleteVote,
} from './votes';

export const proposalsControllers = {
    create: {
        join: createJoinProposal,
        funding: createFundingProposal,
    },
    votes: {
        create: createVote,
        delete: deleteVote,
    },
};
