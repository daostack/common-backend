import { CreateUserPayload } from '../../shared/types/CreateUserPayload';
import { userDb } from '../database';

export const createUser = async (payload: CreateUserPayload) =>
    await userDb.add(payload);
