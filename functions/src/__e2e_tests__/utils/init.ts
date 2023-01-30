import { http, LoggedUser } from "../http.connector";
import { createCommon } from "./common";

export interface InitResult {
  userId: string;
  commonId: string;
}

/** setup a common */
export const initCommon = async (user: LoggedUser): Promise<InitResult> => {
  const common = await createCommon(http);
  return { userId: user.uid, commonId: common.id };
};
