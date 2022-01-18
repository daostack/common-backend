import { UpdateUserPayload } from '../../shared/types/UpdateUserPayload';
import { userDb } from '../database';

export const updateUser = async (payload: UpdateUserPayload) =>
    await userDb.update(payload.userId, payload.changes);
