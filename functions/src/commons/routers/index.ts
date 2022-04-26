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

commonsRouter.post('/test', async (req, res) => {
    console.log('+++' + req.body)

    let sellers : ISeller[] = await sellerDb.getMany( { status: 'pending' } )
    const paymeSellers = (await getSellers({ seller_payme_id: [await getSellerStoreKey()] })).items
    for ( let seller of sellers ) {
        let paymeSeller = paymeSellers.find( e => e.seller_payme_id = seller.paymeSellerId )
        let secondsSinceCreated = firestore.Timestamp.now().seconds - seller.createdAt.seconds
        if ( secondsSinceCreated > 7 * 86400 && !paymeSeller?.seller_approved ) { // 7 days

            // clear bankAccount.identificationDocs array
            let bankAccount = await BankAccountDetailsDb.get( req.body.userId )
            if ( !bankAccount ) throw new CommonError( 'User does not have a bank account record', { userId: req.body.userId } );
            bankAccount.identificationDocs = []
            await BankAccountDetailsDb.update( bankAccount, req.body.userId )

        }
    }
    res.end('111\n')
})
//////////////////////////////////////////////



export default commonsRouter;
