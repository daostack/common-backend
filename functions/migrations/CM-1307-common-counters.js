const admin = require("firebase-admin")
let serviceAccount = require('../env/adminsdk-keys.json')
main()

async function main() {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://common-staging-50741.firebaseio.com",
  })
  let db = admin.firestore()

  const commons = (await db.collection('daos').limit(1).get()).docs
  let c = 0
  for ( let commonSnap of commons ) {
    let common = commonSnap.data(); common.id = commonSnap.id
    c++; console.log(c + '/' + commons.length + ' ' + common.name)
    const proposals = (await db.collection('proposals').where( "commonId", "==", common.id ).get()).docs
    const discussions = (await db.collection('discussion').where( "commonId", "==", common.id ).get()).docs
    let messageCount = 0
    for ( let discussionSnap of discussions ) {
      let discussion = discussionSnap.data(); discussion.id = discussionSnap.id
      const messages = (await db.collection('discussionMessage').where( "discussionId", "==", discussion.id ).get()).docs.map( e => e.data() )
      messageCount += messages.length
      discussion.messageCount = messages.length
      //await db.collection('discussion').doc(discussion.id).update(discussion);
    }
    common.proposalCount = proposals.length
    common.discussionCount = discussions.length
    common.messageCount = messageCount
    console.log(JSON.stringify(common))
    //await db.collection('daos').doc(common.id).update(common);
  }
  process.exit()
}


