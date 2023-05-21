import { env } from "../shared/configs";

export const getProposalLink = (proposalId: string) =>
    `${env.endpoints.appDomain}/proposals/${proposalId}`
