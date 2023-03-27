import { TransactionManager } from '../../util/dbutils/TransactionManager';
import { User } from '../../shared/interfaces/user/User';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { UserCollection } from './UserCollection';


async function getUser(userId: string, throws: true, manager?: TransactionManager): Promise<User | never>;
async function getUser(userId: string, throws: false, manager?: TransactionManager): Promise<User | undefined>;
async function getUser(userId: string, throws: boolean, manager?: TransactionManager) {
  if (!userId) throw new ArgumentError('userId', userId);

  const user = manager ? 
    await manager.get(UserCollection.doc(userId)) : 
    await UserCollection.doc(userId).get();

  if (throws === true) {
    if (user.exists) return user.data() as User
    else throw new NotFoundError('user', userId)
  };

  return user?.data();
}

export { getUser };