import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { getDiscussion } from './getDiscussion';
import { getDiscussions } from './getDiscussions';
import { updateLastMessage } from './updateLastMessage';
import { updateDiscussion } from './updateDiscussion';
import { addDiscussion } from './addDiscussion';

export const discussionCollection = db.collection(COLLECTIONS.Discussion);

export const discussionDb = {
	getDiscussion,
	getDiscussions,
	updateLastMessage,
	updateDiscussion,
	addDiscussion
};
