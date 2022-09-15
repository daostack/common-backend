import { addVote } from './add';
import { deleteVote } from './delete';
import { getVote, getVoteTransactional } from './get';
import { updateVote, updateVoteTransactional } from './update';
import { getManyVotes, getManyVotesTransactional } from './getMany';


export const votesSubcollectionDb = {
    add: addVote,
    get: getVote,
    getMany: getManyVotes,
    update: updateVote,
    delete: deleteVote,

    transactional: {
        get: getVoteTransactional,
        getMany: getManyVotesTransactional,
        update: updateVoteTransactional
    }
}