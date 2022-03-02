import * as functions from 'firebase-functions';

export const retrieveUnusedFundsFromWallets = functions.pubsub
    .schedule('0 0 * * 0') // once a week at 00:00
    .onRun(async () => {
        // get all seller wallets that are approved in the system and transfer all unused funds back to trustee wallet
    });
