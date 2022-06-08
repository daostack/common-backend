import { ArgumentError, NotFoundError } from '../../util/errors';
import { UserCollection } from './index';


export const getUser = async (userId: string, throws = false) => {
  if (!userId) {
    throw new ArgumentError('userId', userId);
  }

  const user = await UserCollection
    .doc(userId)
    .get();

  if (!user.exists && throws) {
    throw new NotFoundError('user.userId', userId);
  }

  return user?.data();
};
