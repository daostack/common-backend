import { ArgumentError } from '../../../util/errors';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';
import { discussionCollection } from './discussionCollection';


async function getDiscussion(discussionId: string, throws: true): Promise<Discussion | never>;
async function getDiscussion(discussionId: string, throws: false): Promise<Discussion | undefined>;
async function getDiscussion(discussionId: string, throws: boolean) {
  if (!discussionId) throw new ArgumentError('discussionId', discussionId);

  const discussion = await discussionCollection
    .doc(discussionId)
    .get();

  if (throws === true) {
    if (discussion.exists) return discussion.data() as Discussion
    else throw new NotFoundError(discussionId, 'discussion');
  };

  return discussion?.data();
}

export { getDiscussion };
