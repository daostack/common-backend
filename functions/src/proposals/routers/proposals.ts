import { commonRouter } from '../../util';
import { proposalsControllers } from '../controllers';

const proposalsRouter = commonRouter();
const proposalsCreateRoutes = commonRouter();

proposalsCreateRoutes.post('/join', proposalsControllers.create.join);
proposalsCreateRoutes.post('/funding', proposalsControllers.create.funding);

proposalsRouter.use('/create', proposalsCreateRoutes);

export {
    proposalsRouter,
};
