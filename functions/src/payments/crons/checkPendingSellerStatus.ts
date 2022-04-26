import * as functions from 'firebase-functions';

export const checkPendingSellerStatus = functions.pubsub
    .schedule('0 1 * * *') // every day at 01:00
    .onRun(async () => {




        

    });
