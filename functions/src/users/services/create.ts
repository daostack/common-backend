import { User } from '../../shared/interfaces/user/User';
import { BaseEntity } from '../../shared/interfaces';
import { userDb } from '../db';
import { CommonError } from '../../util/errors';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';

export const createUser = async (payload: Omit<User, keyof BaseEntity>) => {
    const existingUser = await userDb.get(payload.uid, false);

    if (existingUser) throw new CommonError("Duplicate user already exists", { errorCode: ERROR_CODES.AlreadyExists })
    else {
        return await userDb.add(payload);
    }
}

