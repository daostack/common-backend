import { v4 } from "uuid";
import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";
import { Common, Governance } from "../../shared/interfaces";
import { getGovernanceMVPTemplate } from "../../util/templates";
import { Timestamp } from "firebase-admin/firestore";

interface Options {
  common?: Common;
}

export const createGovernanceFactory = async ({
  common,
}: Options): Promise<Governance> => ({
  ...(await validatedAnCreateGovernance(
    common?.id || v4(),
    getGovernanceMVPTemplate(),
    []
  )),
  id: common?.governanceId || v4(),
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
});
