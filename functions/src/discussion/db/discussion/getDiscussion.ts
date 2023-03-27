import { ArgumentError } from '../../../util/errors';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';
import { discussionCollection } from './discussionCollection';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


async function getDiscussion(discussionId: string, throws: true, manager?: TransactionManager): Promise<Discussion | never>;
async function getDiscussion(discussionId: string, throws: false, manager?: TransactionManager): Promise<Discussion | undefined>;
async function getDiscussion(discussionId: string, throws: boolean, manager?: TransactionManager) {
  if (!discussionId) throw new ArgumentError('discussionId', discussionId);

  const discussion = manager ? 
    await manager.get(discussionCollection.doc(discussionId)) : 
    await discussionCollection.doc(discussionId).get();

  if (throws === true) {
    if (discussion.exists) return discussion.data() as Discussion
    else throw new NotFoundError(discussionId, 'discussion');
  };

  return discussion?.data();
}

export { getDiscussion };
