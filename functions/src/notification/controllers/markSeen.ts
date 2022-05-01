import { responseExecutor } from '../../util/responseExecutor';
import { markSeen as markSeenDb  } from '../business/markSeen';

export const markSeen = async (req, res, next) => {
    await responseExecutor(
        async () => {
          return await markSeenDb(req.body.id, req.user.uid);
        }, {
          req,
          res,
          next,
          successMessage: 'The notification has been marked as seen.',
        });
};
