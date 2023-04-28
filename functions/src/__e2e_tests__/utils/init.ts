import { Common } from "../../shared/interfaces/commons/Common";
import { Circle } from "../../shared/interfaces/governance/Circles";
import { Governance } from "../../shared/interfaces/governance/Governance";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";
import { GovernanceCirclesHelper } from "../../util/helpers/GovernanceCirclesHelper";
import { HttpConnector } from "../http.connector";
import { createCommon } from "./common";
import { getGovernance } from "./governance";

export interface InitResult {
  common: Common;
  governance: Governance;
  circles: {
    leaders: Circle;
    team: Circle;
    supporters: Circle;
  };
}

/** setup a common */
export const initCommon = async (
  _common: Partial<CreateCommonPayload>,
  http: HttpConnector
): Promise<InitResult> => {
  const common = await createCommon(_common, http);
  const governance = await getGovernance(common.id);

  if (governance === null) throw new Error("Governance not found");

  const leaders = GovernanceCirclesHelper.findByNameThrows(
    governance.circles,
    "Leaders"
  );

  const team = GovernanceCirclesHelper.findByNameThrows(
    governance.circles,
    "Team"
  );

  const supporters = GovernanceCirclesHelper.findByNameThrows(
    governance.circles,
    "Supporters"
  );

  return { common, governance, circles: { leaders, team, supporters } };
};
