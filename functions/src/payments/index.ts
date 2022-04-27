import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { paymeRouter, payOutDocsRouter, bankAccountDetailsRouter } from './routers';

const payments = commonRouter();

import * as crons from './crons';

payments.use('/payme', paymeRouter)
payments.use('/payout-docs', payOutDocsRouter);
payments.use('/bank-account-details', bankAccountDetailsRouter);





//////////////////////////////////////////////
// temporarily here, just for testing. will be moved to functions/src/payments/crons/checkPendingSellerStatus.ts
// curl http://localhost:5003/common-dev-dea4e/us-central1/payments/test/test -H 'authorization: {"uid":"user"}' -d '{}'
//////////////////////////////////////////////
const testRouter = commonRouter();

import { getSellers } from '../payments/providers/payme/payOut/getSellers';
import { getSellerStoreKey } from '../payments/providers/payme/utils';
import { sellerDb  } from '../payments/db/sellers/index'
import { ISeller } from '../shared/interfaces/payments/payme/ISeller'
import { firestore } from 'firebase-admin';
import { BankAccountDetailsDb } from '../payments/db/bankAccountDetails'
import { CommonError } from '../util/errors';
import { createEvent } from '../util/db/eventDbService';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';

testRouter.post('/test', async (req, res) => {
    console.log('+++' + req.body)

    const sellers : ISeller[] = await sellerDb.getMany( { status: 'pending' } )
    const paymeSellers = (await getSellers({ seller_payme_id: [await getSellerStoreKey()] })).items
    const userId : string = req.user.uid
    for ( let seller of sellers ) {
        let paymeSeller = paymeSellers.find( e => e.seller_payme_id = seller.paymeSellerId )
        let secondsSinceCreated = firestore.Timestamp.now().seconds - seller.createdAt.seconds
        if ( secondsSinceCreated > 7 * 86400 && !paymeSeller?.seller_approved ) { // 7 days

          
            // clear bankAccount identification docs
            let bankAccount = await BankAccountDetailsDb.get( userId )
            if ( !bankAccount ) throw new CommonError( 'User does not have a bank account record', { userId } );
            bankAccount.identificationDocs = []
            await BankAccountDetailsDb.update( bankAccount, userId )

            // emit the event
            await createEvent( { userId, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_REJECTED } );
      
        }
    }
    res.end('111\n')
})
payments.use('/test', testRouter)
//////////////////////////////////////////////






export const paymentsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/update-buyer-token-status',
      '/payme/payin/update-payment-status',
      '/payme/listener'
    ]
  }));

export const paymentsCrons = crons;
