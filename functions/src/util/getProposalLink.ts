import { env } from "../shared/configs/env";

export const getProposalLink = (proposalId: string) =>
    `${env.endpoints.appDomain}/proposals/${proposalId}`
