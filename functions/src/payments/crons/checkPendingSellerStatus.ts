import * as functions from 'firebase-functions';

import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { getSellerStoreKey } from '../../payments/providers/payme/utils';
import { sellerDb  } from '../../payments/db/sellers/index'
import { ISeller } from '../../shared/interfaces/payments/payme/ISeller'
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';
import { firestore } from 'firebase-admin';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails'
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { num } from '../../util/helpers/numeric'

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
                status: SELLER_STATUSES.APPROVED,
                lastError: ''
              }
              sellerDb.update(sellerUpdate, userId)
              await createEvent({ objectId: seller.id, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED });
        }

        // TODO:
        // * when opening a new proposal - block rejected sellers
        // * when status is approved - don't allow changes to seller.bankaccountdetails...
        // * when fail - delete all seller.bankaccountdetails and not only the docs

        const warn = num(seller.warningCounter) + 1;

        if ( secondsSinceCreated > warn * 7 * 86400 && !paymeSeller?.seller_approved ) { // weeks

            if ( warn <=  3 ) {
                const sellerUpdate: Partial<ISeller> = {
                    id: seller.id,
                    warningCounter: warn
                }
                sellerDb.update(sellerUpdate, userId)
                await createEvent( { userId, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_WARNING } );
                
            } else {
                // clear seller.bankAccountDetails
                const sellerUpdate: Partial<ISeller> = {
                    id: seller.id,
                    status: SELLER_STATUSES.REJECTED,
                    warningCounter: warn,
                    bankAccountDetails: { userId }
                }
                sellerDb.update(sellerUpdate, userId)
    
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
}

export const checkPendingSellerStatusCron = functions.pubsub
    .schedule('15 1 * * *') // every day at 01:15
    .onRun( checkPendingSellerStatus );

