import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { bankAccountDetailsUpdateValidationSchema } from '../../../shared/schemas/bankAccountDetailsUpdate';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { bankAccountDetailsService } from '../../services/bankAccountDetails/index';
import { sellerDb } from '../../db/sellers';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SELLER_STATUSES } from '../../../shared/enums/SELLER_STATUSES';
import { CommonError } from '../../../util/errors';

export const updateBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await BankAccountDetailsDb.get(userId);

            if (!data) throw new NotFoundError(userId);

            await validate(req.body, bankAccountDetailsUpdateValidationSchema);

            if(req.query.isSellerBankAccountDetails) {
                logger.info('Updating seller\'s bank account details', { userId }, { ...req.body });

                const seller = await sellerDb.get(userId);

                if ( !seller ) {
                    throw new CommonError( 'Seller does not exist', req.body );
                }

                if ( seller.status == SELLER_STATUSES.APPROVED ) {
                    throw new CommonError( 'Cannot update bank account details for an approved seller', req.body );
                }

                const updatedSellerDoc: ISeller = {
                    ...seller,
                    bankAccountDetails: {
                        ...seller.bankAccountDetails,
                        ...req.body,
                    },
                };

                return await bankAccountDetailsService.updateSellerBankAccountDetails(updatedSellerDoc, userId);
            }

            logger.info('Updating bank account details', { userId }, { ...req.body });

            return await bankAccountDetailsService.updateBankAccountDetails(req.body, userId);
        },
        {
            req,
            res,
            next,
            successMessage: `Updated bank account details`
        }
    );
