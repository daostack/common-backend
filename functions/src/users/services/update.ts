import { UpdateUserPayload } from '../../shared/types';
import { userDb } from '../db';

export const updateUser = async (payload: UpdateUserPayload) =>
    await userDb.update(payload.userId, payload.changes);
