import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';

export const update = async (change: Pick<Governance, 'actions' | 'circles' | 'proposals'>, governanceId: string, userId: string) => {
    const updatedGovernance = await governanceDb.updateExisting(governanceId, change);
    await createEvent({
        type: EVENT_TYPES.COMMON_GOVERNANCE_UPDATED,
        objectId: governanceId,
        userId,
    });
    return updatedGovernance
}
