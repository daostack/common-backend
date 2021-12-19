import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { redis } from "../../../../util/redis";
import { IUpdateBuyerTokenStatus } from "../../../../shared/interfaces/payments/payme/IUpdateBuyerTokenStatus";


// Function to recieve updates from PayMe
export const updateBuyerTokenStatus = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { body } = req;

            const { payme_transaction_id, payme_signature, payme_sale_id, transaction_id } = body;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`[updateBuyerTokenStatus] md5 verification failed, discarding update`,
                    { transaction_id }, body);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved updated from PayMe`, { transaction_id }, { ...body });


            const transaction = redis.getdel(transaction_id, (err, transaction) => {
                if (!transaction || err) {
                    logger.warn(`REDIS: could not find transaction, discarding update`, { transaction_id }, { transaction })
                    throw new NotFoundError('updateBuyerTokenStatus', transaction_id)
                }
                
                logger.notice(`REDIS: found pending transaction! resolving...`, { transaction_id }, { transaction } )
            })

            await paymePayInService.updateBuyerTokenStatus(body, transaction);

            return null;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
