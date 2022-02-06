import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { getDiscussionMessages, getDiscussionMessagsSnapshot } from './getDiscussionMessages';
import { updateDiscussionMessage } from './updateDiscussionMessage';

export const discussionMessageCollection = db.collection(COLLECTIONS.DiscussionMessage);

export const discussionMessageDb = {
	getDiscussionMessages,
	getDiscussionMessagsSnapshot,
	updateDiscussionMessage,
};
