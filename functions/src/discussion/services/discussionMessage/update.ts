import { Timestamp } from 'firebase-admin/firestore'
import { isNil } from 'lodash'
import { isCommonMember } from '../../../commons/business'
import { UpdateDiscussionMessage } from "../../../shared/schemas/updateDiscussionMessage"
import { discussionMessageDb } from "../../db"


export const updateDiscussionMessageService = async (payload: UpdateDiscussionMessage, commonId: string) => {
    if (!isNil(payload?.mentions)) await Promise.all(payload.mentions.map(async uid => isCommonMember(commonId, uid, true)))

    return await discussionMessageDb.updateDiscussionMessage(payload.discussionMessageId, {
        text: payload.text,
        images: payload.images,
        tags: payload.tags,
        ...(!isNil(payload?.parentId) && { parentId: payload.parentId }),
        ...(!isNil(payload?.mentions) && { mentions: payload.mentions }),
        editedAt: Timestamp.now()
    })

}