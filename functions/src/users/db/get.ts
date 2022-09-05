import { IUser } from '../../shared/interfaces';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { UserCollection } from './index';


async function getUser(userId: string, throws: true): Promise<IUser | never>;
async function getUser(userId: string, throws: false): Promise<IUser | undefined>;
async function getUser(userId: string, throws: boolean) {
  if (!userId) throw new ArgumentError('userId', userId);

  const user = await UserCollection
    .doc(userId)
    .get();

  if (throws === true) {
    if (user.exists) return user.data() as IUser
    else throw new NotFoundError('user.userId', userId)
  };

  return user?.data();
}

export { getUser };