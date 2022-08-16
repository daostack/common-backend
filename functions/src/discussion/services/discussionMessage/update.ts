import { UpdateDiscussionMessagePayload } from "../../../shared/types/UpdateDiscussionMessagePayload"
import { discussionMessageDb } from "../../db"


export const updateDiscussionMessageService = async (payload: UpdateDiscussionMessagePayload) => {
    return await discussionMessageDb.updateDiscussionMessage(payload.discussionMessageId, {
        text: payload.text,
        images: payload.images,
        tags: payload.tags
    })

}