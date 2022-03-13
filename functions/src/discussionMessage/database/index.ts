import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { getDiscussionMessage, getDiscussionMessages, getDiscussionMessagsSnapshot, getDiscussionMessagesByOptions } from './getDiscussionMessages';
import { updateDiscussionMessage } from './updateDiscussionMessage';
import { deleteDiscussionMessage } from './deleteDiscussionMessage';
import { addDiscussionMessage } from './addDiscussionMessage';

export const discussionMessageCollection = db.collection(COLLECTIONS.DiscussionMessage);

export const discussionMessageDb = {
	getDiscussionMessage,
	getDiscussionMessages,
	getDiscussionMessagsSnapshot,
	getDiscussionMessagesByOptions,
	updateDiscussionMessage,
	addDiscussionMessage,
	deleteDiscussionMessage,
};
