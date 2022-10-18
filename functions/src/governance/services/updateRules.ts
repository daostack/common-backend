import { governanceDb } from '../db';
import { UpdatableGovernanceFields } from '../db/update';


export const updateRules = async (governanceId: string, changes: UpdatableGovernanceFields) => {
	return await governanceDb.update(governanceId, changes);
}