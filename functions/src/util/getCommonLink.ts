import { env } from "../shared/configs/env";

export const getCommonLink = (commonId: string) =>
    `${env.endpoints.appDomain}/common/${commonId}`
