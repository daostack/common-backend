
import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { Vote } from '../../../shared/interfaces';
import { db } from '../../../util';
import { addVote } from './add';
import { deleteVote } from './delete';
import { getVote, getVoteTransactional } from './get';
import { updateVote, updateVoteTransactional } from './update';
import { getManyVotes, getManyVotesTransactional } from './getMany';


export const VotesSubcollection = (proposalId: string) =>
    db.collection(COLLECTIONS.Proposals).doc(proposalId).collection(SUBCOLLECTIONS.Votes)
        .withConverter<Vote>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Vote>): Vote {
                return snapshot.data()
            },

            toFirestore(object: Partial<Vote>): FirebaseFirestore.DocumentData {
                return object;
            }
        });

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