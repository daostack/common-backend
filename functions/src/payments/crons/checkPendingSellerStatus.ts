import * as functions from 'firebase-functions';

import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { getSellerStoreKey } from '../../payments/providers/payme/utils';
import { sellerDb  } from '../../payments/db/sellers/index'
import { ISeller } from '../../shared/interfaces/payments/payme/ISeller'
import { firestore } from 'firebase-admin';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails'
//import { CommonError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';

export const checkPendingSellerStatus = async () => {
    const sellers = await sellerDb.getMany( { status: 'pending' } )
    const paymeSellers = (await getSellers({ seller_payme_id: [await getSellerStoreKey()] })).items

    for ( const seller of sellers ) {
        const userId = seller.userId
        const paymeSeller = paymeSellers.find( e => e.seller_payme_id = seller.paymeSellerId )
        const secondsSinceCreated = firestore.Timestamp.now().seconds - seller.createdAt.seconds

        if ( paymeSeller?.seller_approved ) {
            const sellerUpdate: Partial<ISeller> = {
                id: seller.id,
                paymeSellerId: paymeSeller.seller_payme_id,
                status: 'approved',
                lastError: ''
              }
              sellerDb.update(sellerUpdate, userId)
              await createEvent({ objectId: seller.id, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED });
        }

        // TODO:
        // * remove bankaccountdetails collection. all shoulb be inside the seller.
        // after 1 week - email
        // after 2 weeks - email
        // after 3 weeks - email
        // after 4 weeks - set seller.status to 'rejected', and all his pending funding proposals status = 'failed'
        // * when opening a new proposal - block rejected sellers
        // * when status is approved - don't allow changes to seller.bankaccountdetails...
        // * when fail - delete all seller.bankaccountdetails and not only the docs

        if ( secondsSinceCreated > 7 * 86400 && !paymeSeller?.seller_approved ) { // 7 days

            // clear bankAccount identification docs
            const bankAccount = await BankAccountDetailsDb.get( userId )
            if ( bankAccount ) {
              bankAccount.identificationDocs = []
              await BankAccountDetailsDb.update( bankAccount, userId )
            }

            // emit the event
            await createEvent( { userId, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_REJECTED } );
        
        }
    }
}

export const checkPendingSellerStatusCron = functions.pubsub
    .schedule('15 1 * * *') // every day at 01:15
    .onRun( checkPendingSellerStatus );

