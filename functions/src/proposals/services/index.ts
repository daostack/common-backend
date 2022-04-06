import {
    createJoinProposal,
    createFundingProposal,
} from './create';
import {
    createVote,
    updateVote,
    deleteVote,
} from './votes';

export const proposalsServices = {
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
