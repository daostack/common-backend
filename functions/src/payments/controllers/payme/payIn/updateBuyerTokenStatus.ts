import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { IUpdateBuyerTokenStatus } from "../../../../shared/interfaces/payments/payme/IUpdateBuyerTokenStatus";
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { userDb } from '../../../../users/database';


// Function to recieve updates from PayMe
// transaction_id is the cardId
export const updateBuyerTokenStatus = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { body } = req;

            const { 
                payme_transaction_id, 
                payme_signature, 
                payme_sale_id,
                payme_status,
                transaction_id: cardId } = body as IUpdateBuyerTokenStatus;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`md5 verification failed, discarding update`,
                    { cardId }, body);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved updated from PayMe`, { cardId }, { ...body });

            const userId = await redis.getdel(cardId)

            if (!userId) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { cardId })
                throw new NotFoundError(cardId, 'pending transasction')
            }

            if (!await userDb.get(userId)) {
                logger.error(`Could not find user!`,
                    { cardId, userId }, body);
                throw new UnauthorizedError()
            }
            
            logger.notice(`REDIS: found pending transaction! resolving...`, { cardId }, { userId } )

            if (payme_status === PAYME_STATUS.ERROR) {
                // implement err handling and logging
                throw new CommonError('Could not save card!')
            }

            await paymePayInService.updateBuyerTokenStatus(body, { userId, cardId });

            return null;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
