import { discussionCollection } from './discussionCollection'

export const deleteDiscussion = async (discussionId: string) => {
    await discussionCollection.doc(discussionId).delete();
}
