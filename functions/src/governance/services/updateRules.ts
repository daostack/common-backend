import { governanceDb } from '../db';
import { GovernanceUpdateRulesPayload } from '../../shared/types/GovernanceUpdatePayload';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Governance } from '../../shared/interfaces/governance/Governance';


export const updateRules = async (payload: GovernanceUpdateRulesPayload): Promise<Governance> => {
	const updatedGovernance = await governanceDb.updateRules(payload?.governanceId, payload?.changes);

	await createEvent({
		userId: payload.userId,
		objectId: payload.governanceId,
		type: EVENT_TYPES.RULES_UPDATED,

	});

	return updatedGovernance;
}