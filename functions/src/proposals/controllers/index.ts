import {
    createJoinProposal,
    createFundingProposal,
} from './proposals';
import {
    createVote,
    updateVote,
    deleteVote,
} from './votes';

export const proposalsControllers = {
    create: {
        join: createJoinProposal,
        funding: createFundingProposal,
    },
    votes: {
        create: createVote,
        update: updateVote,
        delete: deleteVote,
    },
};
