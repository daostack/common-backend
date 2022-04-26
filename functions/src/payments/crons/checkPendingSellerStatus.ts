import * as functions from 'firebase-functions';
import { getSellers } from '../providers/payme/payOut/getSellers';
import { transferFunds } from '../providers/payme/payOut/transferFunds';
import { getSellerStoreKey, getTrusteeStoreKey } from '../providers/payme/utils';
import { ITransferFundsRequest } from '../../shared/interfaces/payments/payme/ITransferFundsRequest';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';
import { sellerDb  } from '../../payments/db/sellers/index'

export const checkPendingSellerStatus = functions.pubsub
    .schedule('0 1 * * *') // every day at 01:00
    .onRun(async () => {

        let sellers = await sellerDb.getMany( { status: 'pending' } )
        console.log(sellers.length)










        

        const [DAOstack] = (await getSellers({ seller_payme_id: [await getSellerStoreKey()] })).items

        if (DAOstack.seller_wallets.ILS.wallet_releasable > 0) {
            logger.notice("Trying to transfer funds from DAOstack to trustee wallet");

            const body: ITransferFundsRequest = {
                payment: {
                    method: 'funds-transfer',
                    'origin_seller_id': await getSellerStoreKey()
                },
                currency: CURRENCIES.ILS,
                sale_price: DAOstack.seller_wallets.ILS.wallet_releasable,
                product_name: `Transfer to trustee wallet from DAOstack wallet`,
                seller_payme_id: await getTrusteeStoreKey()
            }

            try {
                await transferFunds(body)
                logger.notice('Transfer to trustee wallet completed successfully');
            } catch (e) {
                logger.error('Transfer to trustee wallet failed', e)
            }
        } else {
            logger.notice("No funds to transfer from DAOstack to trustee wallet");
        }
    });
