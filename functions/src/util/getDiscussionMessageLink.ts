import { env } from "../shared/configs/env";

export const getDiscussionMessageLink = (discussionMessageId: string) =>
    `${env.endpoints.appDomain}/discussion-messages/${discussionMessageId}`
