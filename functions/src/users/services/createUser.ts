import { IUser } from '../../shared/interfaces';
import { userDb } from '../database';

export const createUser = async (payload: IUser) =>
    await userDb.add(payload);
