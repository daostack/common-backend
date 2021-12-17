import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { UnauthorizedError } from "../../../../util/errors";

export const updatePaymentStatus = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { body } = req;

            const { payme_transaction_id, payme_signature, payme_sale_id, transaction_id } = body;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                console.log('md5 validation failed')
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved updated from PayMe`, { transaction_id }, { ...body });

            return await paymePayInService.updatePaymentStatus(body)
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
