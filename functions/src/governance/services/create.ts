import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/interfaces';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db/common';


export const create = async (governance: Omit<Governance, keyof BaseEntity>) => {

    const createdGovernance = await governanceDb.create(governance);

    await commonsDb.update({ governanceId: createdGovernance.id }, governance.commonId)

    return createdGovernance
}
