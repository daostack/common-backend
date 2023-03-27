import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/interfaces';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db/common';
import { TransactionManager } from '../../util/dbutils/TransactionManager';


export const create = async (governance: Omit<Governance, keyof BaseEntity>, manager?: TransactionManager) => {

    const createdGovernance = await governanceDb.create(governance, manager);

    await commonsDb.update({ governanceId: createdGovernance.id }, governance.commonId, true, manager)

    return createdGovernance
}
