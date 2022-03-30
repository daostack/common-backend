import { userDb } from '../db';

export const deleteUser = async (userId: string) =>
    await userDb.delete(userId);
