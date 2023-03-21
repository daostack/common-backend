// import * as functions from 'firebase-functions';

// import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
// import { transferFunds } from '../../payments/providers/payme/payOut/transferFunds';
// import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
// import { SellersCollection } from '../../payments/db/sellers';
// import { ITransferFundsRequest } from '../../shared/interfaces/payments/payme/ITransferFundsRequest';
// import { CURRENCIES } from '../../shared/enums/CURRENCIES';

// THIS LOGIC IS WRONG AND JUST REMOVES THE FUNDS FROM WALLETS
// NEEDS TO BE REIMPLEMENTED

// export const retrieveUnusedFundsFromWallets = functions.region(...regions).runWith(VPC_CONNECTOR).pubsub
//     .schedule('0 0 * * 0') // once a week at 00:00
//     .onRun(async () => {
//         const approvedSellers = (
//             await SellersCollection.get()
//         ).docs.map(seller => seller.data().paymeSellerId);

//         const sellersWithUnusedFunds = await getSellers({ seller_payme_id: approvedSellers });

//         await Promise.all(
//             sellersWithUnusedFunds.items.map(
//                 async seller => {
//                     if (seller.seller_wallets.ILS.wallet_releasable > 0) {
//                         const body: ITransferFundsRequest = {
//                             payment: {
//                                 method: 'funds-transfer',
//                                 'origin_seller_id': seller.seller_payme_id,
//                             },
//                             currency: CURRENCIES.ILS,
//                             sale_price: seller.seller_wallets.ILS.wallet_releasable,
//                             product_name: `retrieve unused funds from seller`,
//                             seller_payme_id: await getTrusteeStoreKey(),
//                         };

//                         try {
//                             await transferFunds(body);
//                         } catch (e) {
//                             logger.error('could not transfer funds', { e, seller })
//                         }
//                     }
//                 }
//             )
//         );
//     });
