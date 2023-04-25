import { User } from '../../shared/interfaces/user/User';
import { getOperation, DbOperationConfig } from '../../util/db/operations';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { UserCollection } from './UserCollection';


async function getUser(userId: string, throws: true, config?: DbOperationConfig): Promise<User | never>;
async function getUser(userId: string, throws: false, config?: DbOperationConfig): Promise<User | undefined>;
async function getUser(userId: string, throws: boolean, config?: DbOperationConfig) {
  if (!userId) throw new ArgumentError('userId', userId);

  const user = await getOperation(config, UserCollection.doc(userId))

  if (throws === true) {
    if (user.exists) return user.data() as User
    else throw new NotFoundError('user', userId)
  };

  return user?.data();
}

export { getUser };