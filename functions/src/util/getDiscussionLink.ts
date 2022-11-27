import { env } from "../shared/configs/env";

export const getDiscussionLink = (discussionId: string) =>
    `${env.endpoints.appDomain}/discussions/${discussionId}`
