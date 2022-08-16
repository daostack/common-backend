import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { getDiscussion } from './getDiscussion';
import { getDiscussions } from './getDiscussions';
import { updateLastMessage } from './updateLastMessage';
import { updateDiscussion } from './updateDiscussion';
import { addDiscussion } from './addDiscussion';
import { Discussion } from '../../shared/interfaces/discussions/Discussion';


export const discussionCollection = db.collection(COLLECTIONS.Discussion)
	.withConverter<Discussion>({
		fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Discussion {
			return snapshot.data() as Discussion;
		},

		toFirestore(object: Partial<Discussion>): FirebaseFirestore.DocumentData {
			return object;
		}
	});


export const discussionDb = {
	getDiscussion,
	getDiscussions,
	updateLastMessage,
	updateDiscussion,
	addDiscussion
};
