import * as functions from 'firebase-functions';

import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { getSellerStoreKey } from '../../payments/providers/payme/utils';
import { sellerDb  } from '../../payments/db/sellers/index'
import { ISeller } from '../../shared/interfaces/payments/payme/ISeller'
import { firestore } from 'firebase-admin';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails'
import { CommonError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';

export const checkPendingSellerStatus = functions.pubsub
    .schedule('15 1 * * *') // every day at 01:15
    .onRun(async () => {
        const sellers : ISeller[] = await sellerDb.getMany( { status: 'pending' } )
        const paymeSellers = (await getSellers({ seller_payme_id: [await getSellerStoreKey()] })).items
        for ( let seller of sellers ) {
            const userId = seller.userId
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
    });
