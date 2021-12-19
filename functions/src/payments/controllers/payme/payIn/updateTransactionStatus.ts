import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { UnauthorizedError } from "../../../../util/errors";


// Function to recieve updates from PayMe
export const updateTransactionStatus = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { body } = req;

            const { payme_transaction_id, payme_signature, payme_sale_id, transaction_id } = body;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`[updateTransactionStatus] md5 verification failed, discarding update`,
                    { transaction_id }, body);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved updated from PayMe`, { transaction_id }, { ...body });

            await paymePayInService.updateTransactionStatus(body);

            return null;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
