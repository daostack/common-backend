import { ArgumentError } from '../../util/errors';
import { Nullable } from '../../shared/types/Nullable';
import { IDiscussion } from '../../shared/interfaces/discussions/IDiscussion';
import { NotFoundError } from '../../util/errors';
import { discussionCollection } from './index';
import { IGetDiscussionOptions } from '../../shared/interfaces/discussions/IGetDiscussionOptions';

// discussion can be an Discussion doc or a discussion from a Proposal doc
export const getDiscussion = async (discussionId: string, customOptions?: Partial<IGetDiscussionOptions>): Promise<any> => {
  if (!discussionId) {
    throw new ArgumentError('discussionId', discussionId);
  }

  const defaultDiscussionOptions: IGetDiscussionOptions = { throwOnFailure: true };

  const options = {
    ...defaultDiscussionOptions,
    ...customOptions
  };

  const discussion = (await discussionCollection
    .doc(discussionId)
    .get()).data() as Nullable<IDiscussion>; // | IProposal> @question(for: Moore) Why this can be proposal entity? Does not make any sense to me whatsoever

  if (!discussion && options.throwOnFailure) {
    throw new NotFoundError(discussionId, 'discussion');
  }

  return discussion;
};
