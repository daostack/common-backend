import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";
import { Common } from "../../shared/interfaces/commons/Common";
import { Governance } from "../../shared/interfaces/governance/Governance";
import { HttpConnector } from "../http.connector";
import { createCommon } from "./common";
import { getGovernance } from "./governance";

export interface InitResult {
  common: Common;
  governance: Governance;
}

/** setup a common */
export const initCommon = async (
  _common: Partial<CreateCommonPayload>,
  http: HttpConnector
): Promise<InitResult> => {
  const common = await createCommon(_common, http);
  const governance = await getGovernance(common.id);

  if (governance === null) throw new Error("Governance not found");
  return { common, governance };
};
