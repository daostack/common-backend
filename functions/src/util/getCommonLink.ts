import { env } from "../shared/configs";

export const getCommonLink = (commonId: string) =>
    `${env.endpoints.appDomain}/commons/${commonId}`
