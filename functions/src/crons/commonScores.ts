import * as functions from 'firebase-functions';
import { firestore } from 'firebase-admin';
import { commonsDb } from '../commons/db'

export const commonScores = functions.pubsub
  .schedule('29 */4 * * *') // every 4 hours at the 29th minute
  .onRun(async () => {

    const commons = await commonsDb.getMany( {active: true }) 

    for ( let common of commons ) {
        common.score = 0
        if( Array.isArray(common.members) ) common.score += common.members.length * 100
        common.score += num(common.balance) * 20
        common.score += num(common.raised) * 5
        common.score += num(common.proposalCount) * 30
        common.score += num(common.discussionCount) * 10
        common.score += num(common.messageCount) * 1
        if ( common.updatedAt?.seconds ) common.score += ( firestore.Timestamp.now().seconds - common.updatedAt.seconds ) / 86400 * -100
        if ( common.createdAt?.seconds ) common.score += ( firestore.Timestamp.now().seconds - common.createdAt.seconds ) / 86400 * -2
        common.score = num(Math.floor(common.score))
        console.log( 'COMMON ' + common.name + ' SCORE ' + common.score )
        await commonsDb.update( { id: common.id, score: common.score }, false )
    }

    function isNumeric(n) {
      return !isNaN(parseFloat(n)) && isFinite(n);
    }
    
    function num(s) {
      if (isNumeric(s)) return Number(s)
      return 0
    }
    
  });
