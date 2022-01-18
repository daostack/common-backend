import { userDb } from '../database';

export const deleteUser = async (userId: string) =>
    await userDb.delete(userId);
