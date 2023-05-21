import { env } from "../shared/configs";

export const getDiscussionMessageLink = (discussionMessageId: string) =>
    `${env.endpoints.appDomain}/discussion-messages/${discussionMessageId}`
