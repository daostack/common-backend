import { Timestamp } from 'firebase-admin/firestore'
import { UpdateDiscussionMessage } from "../../../shared/schemas/updateDiscussionMessage"
import { discussionMessageDb } from "../../db"


export const updateDiscussionMessageService = async (payload: UpdateDiscussionMessage) => {
    return await discussionMessageDb.updateDiscussionMessage(payload.discussionMessageId, {
        text: payload.text,
        images: payload.images,
        tags: payload.tags,
        ...(typeof payload?.parentId !== 'undefined' && { parentId: payload.parentId }),
        editedAt: Timestamp.now()
    })

}