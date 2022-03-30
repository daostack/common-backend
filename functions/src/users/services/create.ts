import { IUser } from '../../shared/interfaces';
import { userDb } from '../db';

export const createUser = async (payload: IUser) =>
    await userDb.add(payload);
