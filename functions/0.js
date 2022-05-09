const admin = require("firebase-admin")

const serviceAccount = {
  "type": "service_account",
  "project_id": "common-staging-50741",
  "private_key_id": "c95f71012c19afe6815b2d0aa08dfa4fbd82400f",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCmhogeZZXKrcnx\nz9Ibz3MhXo8vCwlzIIX89a9d2Mg712+hyHZXG4Qfnidf3TN4UNnlYw7cJa7DL1Ri\nBmVVgwSDQOb7yBIEoA3DdcADtAfY2kQy92Zx42LeqnUA8PdB213D0EdZwvPmOF/X\nSiUeAjofsw9veQTs0t7yM/Sf5tv4nWFlWF41BIQVAGvgofu3Gq7QDMJOvU7FG8cq\nwuJLKxnX/Mi+lSP08p0qaD65o1k18+sbrVo3512/9BiSVB6Mz9wNFL2eZZXcwDmI\nYh/t2t7Y4b0EL4Q/zm7VwpLYSnF/OXkSdqTA5BggmwGZAxT1yu1X4uQ/NHYXxhq+\nmZpyaeO5AgMBAAECggEABRa/4qPqlbDFZtcZveFTTJ4B5Kdi8Mp55b7RTt4g0llV\nTz2bxjIwUbII1IBjQgZAfmbOTbJ2Gn9gBgXZg2k3UlaBqIiW6l7ExOgch9Bw2/Lh\nmige0JSpERJm9HIosDHGtgTvpUHUp8Cpxx+8LiRVx+G2M0sguCcCiqbFTzykFL8X\nySQf4tOrEsntnwXfVKlvpsDZuR19FZ9rKHommvLUCfWSB6rmHuh0dAs0NG91Jrfo\n2PZJ5bpP47Us8q4VObXAXLOM7ulNsnctWkydutid67RwCUKU3jlwLxU2wk3+662m\nRc9QpAEC8b6U2YOreeEWnr+U90/hlv9Wg9bQOzaITQKBgQDmDfHaQlv74B6qxmCX\n/ms2kCoR/soslyaxx+GfmLUfgAmax9ZHlDLW/FfsR08+yYgMoarJN9s+T7DhEdu6\nLnfFiMh/S1erFnif4DT/LVFiLMv0OPoPO3/3ZJzzOPq3Q16QUYt7/SYeU8YMbWOV\n881Eoxg0WLJWEvvwcCohx5XntQKBgQC5TmZ64OpwLlzUH2azcoorPkFo1LtomLCx\nkZ/Fo+3pHUvsQ4NakKxtLrb5HJHUzPwcO2wy+70MbBFoy+oiwdu0rGHDvvCRS41y\ni7UY5U5dusViUT/bv5gCWi8BwcqaCCQoo5JcE8XHmK0g38HBFi3I8FT/W1PE9Z6r\n5cTx343GdQKBgFtDpvGOJ82ZULEw97r0jHXd5UK0UGI2KHyYrhJRU3FGqwjDRGer\nDCwreXnbpD1lV9qi/AzNYuWqWaJAImoO6ybrJ5cQPZw60umh2YRt5v5KhTLCs7j9\nQrvTJ0x6C0ROrqIUJ4CtocSgOU5OyxX+3SzggsapdT4eU+JDrQMvmXGNAoGACuOD\nfBb5T6w5wjEyLLs/STk4SLuvY38NavG+rLNsSHVzP6fb8RdtOmEzWUIHg7Sj39jS\nC9DlE/TJtRm+YVp42Y4DlKgEpNUGs8Nn2dWnnDRcYuGZWgVRHlpERtsnV5PA5C5w\nbD6xMYBUNAlR7lGqURNmOzcXngw8zacLwpa7Uv0CgYBFslsa+j0sS/8S+Z6HOkzz\nwYZQQYrlK7cSs5HePVu4wOsputgvbT0EDYfhBh9cnfNf73+prmWzAf2FDcsuIaPK\nEDf2tJ+b4DSMZhSpMWuzmJE75ZHgiCGUp6KTCC+gedRtRanbjs5UJIARnkqqGQbn\n1T+I8mYnnJ06cKrzm1z6fA==\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-akfmp@common-staging-50741.iam.gserviceaccount.com",
  "client_id": "100927519517072962473",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-akfmp%40common-staging-50741.iam.gserviceaccount.com"
}

main()
async function main() {

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://common-staging-50741.firebaseio.com",
  })

  const commons = (await admin.firestore().collection('daos').limit(3).get()).docs.map( e => e.data() )

  for ( let common of commons ) {
    console.log(common.name)
    const proposals = (await admin.firestore().collection('proposals').where( "commonId", "==", common.id ).get()).docs
    const discussions = (await admin.firestore().collection('discussion').where( "commonId", "==", common.id ).get()).docs

    let messageCount = 0
    for ( let discussionSnap of discussions ) {
      let discussion = discussionSnap.data(); discussion.id = discussionSnap.id
      const messages = (await admin.firestore().collection('discussionMessage').where( "discussionId", "==", discussion.id ).get()).docs.map( e => e.data() )
      messageCount += messages.length
      discussion.messageCount = messages.length
      // UPDATE DISCUSSION
    }

    common.proposalCount = proposals.length
    common.discussionCount = discussions.length
    common.messageCount = messageCount

console.log(JSON.stringify(common))
    // UPDATE COMMON
  }
}


