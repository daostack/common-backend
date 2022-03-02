import * as functions from 'firebase-functions';

export const withdrawFundsFromSellerToBank = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {
        // get all funding proposals with the mark of PENDING_BANK_WITHDRAWAL and initiate bank withdrawal from that seller,
        // if there is not enough funds in the seller wallet, change mark to PENDING_WALLET_TRANSFER and return
        // if there is enough, try to withdraw the funds and finalize the proposal
    });
