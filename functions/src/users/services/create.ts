import { User } from '../../shared/interfaces/User';
import { BaseEntity } from '../../shared/interfaces';
import { userDb } from '../db';

export const createUser = async (payload: Omit<User, keyof BaseEntity>) =>
    await userDb.add(payload);
