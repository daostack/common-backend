import { ArgumentError } from '../../../util/errors';
import { Nullable } from '../../../shared/types/Nullable';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';
import { discussionCollection } from './index';
import { GetDiscussionOptions } from '../../../shared/interfaces/discussions/GetDiscussionOptions';

// discussion can be an Discussion doc or a discussion from a Proposal doc
export const getDiscussion = async (discussionId: string, customOptions?: Partial<GetDiscussionOptions>) => {
  if (!discussionId) {
    throw new ArgumentError('discussionId', discussionId);
  }

  const defaultDiscussionOptions: GetDiscussionOptions = { throwOnFailure: true };

  const options = {
    ...defaultDiscussionOptions,
    ...customOptions
  };

  const discussion = (await discussionCollection
    .doc(discussionId)
    .get()).data() as Nullable<Discussion>; // | Proposal> @question(for: Moore) Why this can be proposal entity? Does not make any sense to me whatsoever

  if (!discussion && options.throwOnFailure) {
    throw new NotFoundError(discussionId, 'discussion');
  }

  return discussion;
};
