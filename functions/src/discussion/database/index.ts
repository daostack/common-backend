import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { getDiscussion } from './getDiscussion';
import { updateLastMessage } from './updateLastMessage';
import { updateDiscussion } from './updateDiscussion';

export const discussionCollection = db.collection(COLLECTIONS.Discussion);

export const discussionDb = {
	getDiscussion,
	updateLastMessage,
	updateDiscussion,
};
