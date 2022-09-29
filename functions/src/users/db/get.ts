import { User } from '../../shared/interfaces/User';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { UserCollection } from './UserCollection';


async function getUser(userId: string, throws: true): Promise<User | never>;
async function getUser(userId: string, throws: false): Promise<User | undefined>;
async function getUser(userId: string, throws: boolean) {
  if (!userId) throw new ArgumentError('userId', userId);

  const user = await UserCollection
    .doc(userId)
    .get();

  if (throws === true) {
    if (user.exists) return user.data() as User
    else throw new NotFoundError('user.userId', userId)
  };

  return user?.data();
}

export { getUser };