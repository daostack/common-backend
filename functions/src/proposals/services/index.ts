import {
    createVote,
    updateVote,
    deleteVote,
} from './votes';

export const proposalsServices = {
    votes: {
        create: createVote,
        update: updateVote,
        delete: deleteVote,
    },
};
