import { IUser } from '../../shared/interfaces';
import { BaseEntity } from '../../shared/interfaces';
import { userDb } from '../db';

export const createUser = async (payload: Omit<IUser, keyof BaseEntity>) =>
    await userDb.add(payload);
