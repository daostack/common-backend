import { HttpConnector } from "../http.connector";
import { createCommon } from "./common";

export interface InitResult {
  commonId: string;
}

/** setup a common */
export const initCommon = async (http: HttpConnector): Promise<InitResult> => {
  const common = await createCommon({}, http);
  return { commonId: common.id };
};
