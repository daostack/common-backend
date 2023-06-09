import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs';
import { Discussion , DiscussionMessage , CommonFeedObject } from '../../shared/interfaces';

import { COLLECTIONS } from '../../shared/enums';
import { commonFeedDb } from '../../commons/db/commonFeed';
import { proposalsDb } from '../../proposals/db/proposals';
import { discussionMessageCollection } from '../db/discussionMessage';
import { feedItemFollowsDb } from '../../users/db/feedItemFollows';
import { inboxItemDb } from '../../users/db/inbox';
import { runTriggerMiddlewares } from '../../util';


export const onDiscussionUpdated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Discussion}/{id}`)
    .onUpdate(async (update) => runTriggerMiddlewares(async () => {
        const currDiscussion = update.after.data() as Discussion;
        const prevDiscussion = update.before.data() as Discussion;


        let messageContent: CommonFeedObject['data']['lastMessage'] = undefined;
        let lastMessage: DiscussionMessage | undefined = undefined;
        try {
            if (prevDiscussion.lastMessage?.toMillis() !== currDiscussion.lastMessage?.toMillis()) {
                lastMessage = (
                  await discussionMessageCollection
                    .where("discussionId", "==", currDiscussion.id)
                    .orderBy("createdAt", "desc")
                    .limit(1)
                    .get()
                ).docs[0].data();
                messageContent = {
                    userName: lastMessage.ownerName,
                    content: lastMessage.text
                }
            }
        } catch (err) {
            logger.error('onDiscussionUpdated: couldnt get last message', err)
        }

        const shouldUpdateLastMessage = lastMessage?.ownerType === 'user';
        const feedItem = await commonFeedDb.get(currDiscussion?.proposalId ?? currDiscussion.id, currDiscussion.commonId, false);

        if (feedItem) {
            if (currDiscussion?.proposalId) {
                await proposalsDb.update(currDiscussion.proposalId, { updatedAt: currDiscussion.updatedAt })
                await commonFeedDb.update(
                    {
                        updatedAt: currDiscussion.updatedAt,
                        ...(messageContent && shouldUpdateLastMessage && {
                            data: {
                                lastMessage: messageContent,
                                hasImages: !!lastMessage?.images?.length,
                                hasFiles: !!lastMessage?.files?.length,
                            }
                        })
                    },
                    currDiscussion.proposalId, currDiscussion.commonId)
            } else {
                await commonFeedDb.update(
                    {
                        circleVisibility: currDiscussion?.circleVisibility || [],
                        updatedAt: currDiscussion.updatedAt,
                        ...(messageContent && shouldUpdateLastMessage &&{
                            data: {
                                lastMessage: messageContent,
                                hasImages: !!lastMessage?.images?.length,
                                hasFiles: !!lastMessage?.files?.length,

                            }
                        })
                    },
                    currDiscussion.id, currDiscussion.commonId)
            }

            if (lastMessage && feedItem && lastMessage.ownerType === 'user') {
                const follow = await feedItemFollowsDb.add(
                  {
                    type: feedItem.data.type,
                    feedItemId: feedItem.id,
                    emailSubscribed: true,
                    pushSubscribed: true,
                    commonId: currDiscussion.commonId,
                  },
                  lastMessage.ownerId
                );

                if (follow) {
                  await inboxItemDb.add({
                    type: "FeedItemFollow",
                    itemId: follow.id,
                    userId: lastMessage.ownerId,
                    updatedAt: feedItem.updatedAt,
                  });
                }
            }
        }
    }));
