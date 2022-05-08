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


import { firestore } from 'firebase-admin';
import {commonsDb} from '../db'
// curl http://localhost:5003/common-dev-dea4e/us-central1/commons/test -H 'Content-Type: application/json' -H 'authorization: {"uid":"user"}' -d '{}'
commonsRouter.post('/test', async (req, res) => {
    console.log('++++++++', req.body)
    let commons = await commonsDb.getMany( {active: true }) 

    for ( let common of commons ) {
        common.score = 0
        if( Array.isArray(common.members) ) common.score += common.members.length * 100
        common.score += num(common.balance) * 20
        common.score += num(common.raised) * 5
        common.score += num(common.proposalCount) * 30
        common.score += num(common.discussionCount) * 10
        common.score += num(common.messageCount) * 1
        common.score += ( firestore.Timestamp.now().seconds - common.updatedAt.seconds ) / 86400 * -100
        common.score += ( firestore.Timestamp.now().seconds - common.createdAt.seconds ) / 86400 * -2
        common.score = Math.floor(common.score)
        console.log('score ' + common.score)
        commonsDb.update(common)
    }
    res.end('DONE\n')

    function isNumeric(n) {
      return !isNaN(parseFloat(n)) && isFinite(n);
    }
    function num(s) {
      if (isNumeric(s)) return Number(s)
      return 0
    }

    
})


export default commonsRouter;
