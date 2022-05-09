import { commonRouter } from '../../util';
import { env } from '../../shared/configs/env';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';
import { commonsControllers } from '../controllers';

const commonsRouter = commonRouter();

commonsRouter.post('/create', commonsControllers.create);

if (env.environment === ENVIRONMENTS.STAGING || env.environment === ENVIRONMENTS.DEV) {
    commonsRouter.delete('/delete', commonsControllers.delete);
}

commonsRouter.post('/update', commonsControllers.update);

commonsRouter.get('/search', commonsControllers.search);

commonsRouter.post('/deactivate', commonsControllers.deactivate);

commonsRouter.post('/immediate-contribution', commonsControllers.immediateContribution);

commonsRouter.post('/leave', commonsControllers.leave);


export default commonsRouter;
