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

// curl http://localhost:5003/common-dev-dea4e/us-central1/commons/common-common_counters_migration -H 'Content-Type:application/json' -H 'authorization: {"uid":"user"}' -d '{}'
import { commonsDb } from '../db'
import { discussionDb } from '../../discussion/database'
import { discussionMessageDb } from '../../discussionMessage/database'
import { proposalsDb } from '../../proposals/db'
commonsRouter.post('/common_counters_migration', async (req, res) => {
    console.log(req.body)
    const commons = await commonsDb.getMany({})
    for ( let common of commons ) {
      res.write(common.name + '\n')
      const proposals = await proposalsDb.getMany({ commonId: common.id })
      const discussions = await discussionDb.getDiscussions( { commonId: common.id } )
      let messageCount = 0
      for ( let discussion of discussions ) {
        const discussionMessages = await discussionMessageDb.getDiscussionMessages(discussion.id, 999999)
        messageCount += discussionMessages.length
        discussion.messageCount = discussionMessages.length
        await discussionDb.updateDiscussion(discussion.id, discussion)
      }
      common.proposalCount = proposals.length
      common.discussionCount = discussions.length
      common.messageCount = messageCount
      await commonsDb.update(common)
    }
    res.write('MIGRATION DONE\n')
    res.end()
})



export default commonsRouter;
