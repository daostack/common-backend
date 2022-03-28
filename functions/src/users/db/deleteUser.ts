import { IUser } from '../../shared/interfaces/IUser';
import { UserCollection } from './index';
import { CommonError } from '../../util/errors';
import { getUser } from './getUser';

export const deleteUser = async (userId: string): Promise<IUser> => {
    let userRecord: IUser;

    try {
        userRecord = await getUser(userId); //will automatically throw a NotFoundError(...) if doesn't exist

        await UserCollection
            .doc(userId)
            .delete();
    } catch (err) {
        throw new CommonError('Could not delete the user: ', err);
    }

    return userRecord;
};
