import { ArgumentError } from '../../../util/errors';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';
import { discussionCollection } from './discussionCollection';


async function getDiscussion(discussionId: string, throws: true): Promise<Discussion | never>;
async function getDiscussion(discussionId: string, throws: false): Promise<Discussion | undefined>;
async function getDiscussion(discussionId: string, throws: boolean) {
  if (!discussionId) throw new ArgumentError('discussionId', discussionId)

  const discussion = await discussionCollection
      .where('id', '==', discussionId)
      .where('isDeleted', '==', false)
      .get()
      .then((querySnapshot) => {
          if (querySnapshot.empty) return null
          else return querySnapshot.docs[0]
      })

  if (throws === true && discussion === null) {
      throw new NotFoundError(discussionId, 'discussion')
  }

  return discussion?.data()
}

async function unsafe_getDiscussion(discussionId: string, throws: boolean) {
    if (!discussionId) throw new ArgumentError('discussionId', discussionId)
  
    const discussion = await discussionCollection
        .where('id', '==', discussionId)
        .get()
        .then((querySnapshot) => {
            if (querySnapshot.empty) return null
            else return querySnapshot.docs[0]
        })
  
    if (throws === true && discussion === null) {
        throw new NotFoundError(discussionId, 'discussion')
    }
  
    return discussion?.data()
  }

export { getDiscussion, unsafe_getDiscussion };
