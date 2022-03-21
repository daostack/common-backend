import {
    createJoinProposal,
    createFundingProposal,
} from './create';
import {
    createVote,
    deleteVote,
} from './votes';

export const proposalsServices = {
    create: {
        join: createJoinProposal,
        funding: createFundingProposal,
    },
    votes: {
        create: createVote,
        delete: deleteVote,
    },
};
