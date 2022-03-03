import * as functions from 'firebase-functions';

export const transferFundsToWalletsPayme = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {
        // get all funding proposals with the mark of PENDING_WALLET_TRANSFER and transfer funds to the proposer's wallet,
        // after that try to withdraw the funds and finalize the proposal
    });
