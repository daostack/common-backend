import * as functions from 'firebase-functions';

export const checkPendingSellerStatus = functions.pubsub
    .schedule('22 1 * * *') // every day at 01:22
    .onRun(async () => {




        

    });
