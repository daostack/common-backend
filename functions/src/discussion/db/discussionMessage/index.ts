import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { getDiscussionMessages } from './getDiscussionMessages';
import { getDiscussionMessagesByOptions } from './getDiscussionMessagesByOptions';
import { getDiscussionMessage } from './getDiscussionMessage'
import { getDiscussionMessagsSnapshot } from './getDiscussionMessagsSnapshot'
import { updateDiscussionMessage } from './updateDiscussionMessage';
import { deleteDiscussionMessage } from './deleteDiscussionMessage';
import { addDiscussionMessage } from './addDiscussionMessage';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';


export const discussionMessageCollection = db.collection(COLLECTIONS.DiscussionMessage)
	.withConverter<DiscussionMessage>({
		fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): DiscussionMessage {
			return snapshot.data() as DiscussionMessage;
		},

		toFirestore(object: Partial<DiscussionMessage>): FirebaseFirestore.DocumentData {
			return object;
		}
	});

export const discussionMessageDb = {
	getDiscussionMessage,
	getDiscussionMessages,
	getDiscussionMessagsSnapshot,
	getDiscussionMessagesByOptions,
	updateDiscussionMessage,
	addDiscussionMessage,
	deleteDiscussionMessage,
};
