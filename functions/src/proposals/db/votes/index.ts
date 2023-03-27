import { addVote } from './add';
import { deleteVote } from './delete';
import { getVote } from './get';
import { updateVote } from './update';
import { getManyVotes } from './getMany';


export const votesSubcollectionDb = {
    add: addVote,
    get: getVote,
    getMany: getManyVotes,
    update: updateVote,
    delete: deleteVote,
}