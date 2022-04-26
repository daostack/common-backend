import { commonRouter } from '../../util';
import { env } from '../../shared/configs/env';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';
import { commonsControllers } from '../controllers';

const commonsRouter = commonRouter();

commonsRouter.post('/create', commonsControllers.create);

if (env.environment === ENVIRONMENTS.STAGING || env.environment === ENVIRONMENTS.DEV) {
    commonsRouter.delete('/delete', commonsControllers.delete);
}

commonsRouter.post('/update', commonsControllers.update);

commonsRouter.get('/search', commonsControllers.search);

commonsRouter.post('/deactivate', commonsControllers.deactivate);

commonsRouter.post('/immediate-contribution', commonsControllers.immediateContribution);

commonsRouter.post('/leave', commonsControllers.leave);



//////////////////////////////////////////////
// temporarily here, just for testing. will be moved to functions/src/payments/crons/checkPendingSellerStatus.ts
//////////////////////////////////////////////
import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { getSellerStoreKey } from '../../payments/providers/payme/utils';
import { sellerDb  } from '../../payments/db/sellers/index'
import { ISeller } from '../../shared/interfaces/payments/payme/ISeller'
import { firestore } from 'firebase-admin';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails'
import { CommonError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';

commonsRouter.post('/test', async (req, res) => {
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
//////////////////////////////////////////////



export default commonsRouter;
