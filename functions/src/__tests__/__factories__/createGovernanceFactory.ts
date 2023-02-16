import { v4 } from "uuid";
import { validatedAnCreateGovernance } from "../../governance/business/governanceValidationAndFormat";
import { Common } from "../../shared/interfaces/commons/Common";
import { Governance } from "../../shared/interfaces/governance/Governance";
import { getGovernanceMVPTemplate } from "../../util/templates/governanceMVPTemplate";
import { Timestamp } from 'firebase-admin/firestore';


interface Options {
    common?: Common
}

export const createGovernanceFactory = async ({ common }: Options): Promise<Governance> =>
({
    ...await validatedAnCreateGovernance(common?.id || v4(), getGovernanceMVPTemplate(), []),
    id: common?.governanceId || v4(),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
})