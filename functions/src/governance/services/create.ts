import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/interfaces';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db/common';
import { DbOperationConfig } from '../../util/db/operations';


export const create = async (governance: Omit<Governance, keyof BaseEntity>, config?: DbOperationConfig) => {

    const createdGovernance = await governanceDb.create(governance, config);

    await commonsDb.update({ governanceId: createdGovernance.id }, governance.commonId, true, config)

    return createdGovernance
}
