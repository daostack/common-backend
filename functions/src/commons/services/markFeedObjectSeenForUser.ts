import { MarkFeedObjectSeenForUser } from "../../shared/schemas/markFeedObjectSeenForUser";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from 'firebase-admin/firestore'
import { discussionMessageDb } from "../../discussion/db";
import { LastSeenEntity } from "../../shared/interfaces/commons/CommonFeedObjectUserUnique";
import dayjs from "dayjs";

export const markFeedObjectSeenForUser = async ({
    feedObjectId,
    commonId,
    lastSeenId,
    userId,
    type
}: MarkFeedObjectSeenForUser) => {

    await commonFeedDb.getByObjectId(feedObjectId, commonId, true);

    const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(feedObjectId, userId, commonId, false);

    if (!feedObjectUserUnique) {
        return await commonFeedObjectUserUniqueDb.add({
            createdAt: Timestamp.now(),
            lastSeen: {
                id: lastSeenId,
                type
            },
            feedObjectId,
            userId,
            count: 0
        }, commonId)
    }

    if (feedObjectUserUnique?.lastSeen?.id !== lastSeenId) {
        if (type !== LastSeenEntity.DiscussionMessage) throw "Not implemented"
        const currentLastSeenObject = feedObjectUserUnique?.lastSeen?.id ? await discussionMessageDb.getDiscussionMessage(feedObjectUserUnique?.lastSeen?.id, false) : null
        const nextLastSeenObject = await discussionMessageDb.getDiscussionMessage(lastSeenId, true)

        if (currentLastSeenObject) {
            if (dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(currentLastSeenObject.createdAt.toDate())) {
                return await commonFeedObjectUserUniqueDb.update({
                    lastSeen: {
                        id: lastSeenId,
                        type
                    },
                    count: 0
                }, feedObjectId, userId, commonId)
            }
        }
    } else {
        return await commonFeedObjectUserUniqueDb.update({
            lastSeen: {
                id: lastSeenId,
                type
            },
            count: 0
        }, feedObjectId, userId, commonId)
    }
}