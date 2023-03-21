import * as functions from 'firebase-functions';
import { VPC_CONNECTOR, regions } from '../../shared/configs/RUNTIME_OPTIONS';
import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { sellerDb } from '../../payments/db/sellers/index'
import { ISeller } from '../../shared/interfaces/payments/payme/ISeller'
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';
import { Timestamp } from 'firebase-admin/firestore';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails'
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { num } from '../../util/helpers/num'

export const checkPendingSellerStatus = async () => {
    const sellers = await sellerDb.getMany({ status: SELLER_STATUSES.PENDING })

    const paymeSellerIds = sellers.map(seller => seller.paymeSellerId).filter(d => d !== undefined)

    const paymeSellers = (await getSellers({ seller_payme_id: paymeSellerIds })).items

    for (const seller of sellers) {
        const userId = seller.userId
        const paymeSeller = paymeSellers.find(e => e.seller_payme_id = seller.paymeSellerId)
        const secondsSinceCreated = Timestamp.now().seconds - seller.createdAt.seconds

        logger.notice('pendingSeller', { localSeller: seller, paymeSeller })

        if (paymeSeller?.seller_approved) {
            const sellerUpdate: Partial<ISeller> = {
                id: seller.id,
                paymeSellerId: paymeSeller.seller_payme_id,
                status: SELLER_STATUSES.APPROVED,
                lastError: ''
            }
            sellerDb.update(sellerUpdate, userId)
            await createEvent({ objectId: seller.id, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED });
        }

        const warn = num(seller.warningCounter) + 1;

        if (secondsSinceCreated > warn * 7 * 86400 && !paymeSeller?.seller_approved) { // weeks
            if (warn <= 3) {
                const sellerUpdate: Partial<ISeller> = {
                    id: seller.id,
                    warningCounter: warn
                }
                await sellerDb.update(sellerUpdate, userId)
                await createEvent({ userId, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_WARNING });

            } else {

                // update seller
                const sellerUpdate: Partial<ISeller> = {
                    id: seller.id,
                    status: SELLER_STATUSES.REJECTED,
                    warningCounter: warn,
                }
                sellerDb.update(sellerUpdate, userId)

                // clear bankAccount identification docs
                try {

                    await BankAccountDetailsDb.delete(userId)
                } catch (e) {
                    // probably bankAccountDetails don't exist.
                }

                // emit the event
                await createEvent({ userId, type: EVENT_TYPES.PAYME_SELLER_VALIDATION_REJECTED });

            }
        }
    }
}

export const checkPendingSellerStatusCron = functions.region(...regions).runWith(VPC_CONNECTOR).pubsub
    .schedule('15 1 * * *') // every day at 01:15
    .onRun(checkPendingSellerStatus);

