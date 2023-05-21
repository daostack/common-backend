import { env } from "../shared/configs";

export const getDiscussionLink = (discussionId: string) =>
    `${env.endpoints.appDomain}/discussions/${discussionId}`
