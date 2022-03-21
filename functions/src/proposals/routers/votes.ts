import { commonRouter } from '../../util';
import { proposalsControllers } from '../controllers';

const votesRouter = commonRouter();

votesRouter.post('/create/vote', proposalsControllers.votes.create);
votesRouter.post('/delete/vote', proposalsControllers.votes.delete);

export {
    votesRouter,
};
