const admin = require("firebase-admin")
const databaseURL = "https://common-dev-dea4e.firebaseio.com"; const serviceAccount = require('../../env/dev/adminsdk-keys.dev.json')
//const databaseURL = "https://common-staging-50741.firebaseio.com"; const serviceAccount = require('../../env/staging/adminsdk-keys.json')
//const databaseURL = "https://common-daostack.firebaseio.com"; const serviceAccount = require('../../env/production/adminsdk-keys.json')

main()

async function main() {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL
  })
  let db = admin.firestore()

  const commons = (await db.collection('daos').limit(999999).where('active', '==', true).get()).docs
  let c = 0
  for ( let commonSnap of commons ) {
    const common = commonSnap.data(); common.id = commonSnap.id
    c++;
    console.log(c + '/' + commons.length + ' ' + common.name)
    const proposals = (await db.collection('proposals').where( "commonId", "==", common.id ).where( "type", "==", "fundingRequest" ).get()).docs
    const discussions = (await db.collection('discussion').where( "commonId", "==", common.id ).get()).docs
    let messageCount = 0
    for ( let discussionSnap of discussions ) {
      const discussion = discussionSnap.data(); discussion.id = discussionSnap.id
      const messages = (await db.collection('discussionMessage').where( "discussionId", "==", discussion.id ).get()).docs.map( e => e.data() )
      const up = { messageCount: messages.length }
      console.log('Discussion - ' + discussion.title + ' --- ' + JSON.stringify(up))
      await db.collection('discussion').doc(discussion.id).update(up);
      messageCount += messages.length
    }

    for ( let proposalSnap of proposals ) {
      const proposal = proposalSnap.data(); proposal.id = proposalSnap.id
      const messages = (await db.collection('discussionMessage').where( "discussionId", "==", proposal.id ).get()).docs.map( e => e.data() )
      const up = { messageCount: messages.length }
      console.log('Proposal - ' + proposal.id + ' --- ' + JSON.stringify(up))
      await db.collection('proposals').doc(proposal.id).update(up);
      messageCount += messages.length
    }

    const up = {
      proposalCount: proposals.length,
      discussionCount: discussions.length,
      messageCount: messageCount,
    } 

    let score = 0
    if( Array.isArray(common.members) ) score += common.members.length * 100
    score += num(common.balance) * 20
    score += num(common.raised) * 5
    score += num(up.proposalCount) * 30
    score += num(up.discussionCount) * 10
    score += num(up.messageCount) * 1
    if ( common.updatedAt?.seconds ) score += ( admin.firestore.Timestamp.now().seconds - common.updatedAt.seconds ) / 86400 * -100
    if ( common.createdAt?.seconds ) score += ( admin.firestore.Timestamp.now().seconds - common.createdAt.seconds ) / 86400 * -2
    score = num(Math.floor(score))
    up.score = score

    console.log('Common - ' + common.name + ' --- ' + JSON.stringify(up))
    await db.collection('daos').doc(common.id).update(up);
  }
  process.exit()
}

function isNumeric(n) {
  return !isNaN(parseFloat(n)) && isFinite(n);
}

function num(s) {
  if (isNumeric(s)) return Number(s)
  return 0
}
    

