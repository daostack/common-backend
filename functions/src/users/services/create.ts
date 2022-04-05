import { IUser } from '../../shared/interfaces';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { userDb } from '../db';

export const createUser = async (payload: Omit<IUser, BaseEntity>) =>
    await userDb.add(payload);
