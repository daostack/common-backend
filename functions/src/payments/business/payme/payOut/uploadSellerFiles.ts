import { NotImplementedError } from '../../../../util/errors';
import { ISellerFile } from '../../../../shared/interfaces/payments/payme/ISellerFile';
import { IDocInfo } from '../../../../shared/interfaces/payments/IDocInfo';
import { LANGUAGES } from '../../../../shared/enums/payme/LANGUAGES';
import { validate } from '../../../../util/validate';
import { uploadSellerFilesRequestValidationSchema } from '../../../../shared/schemas/uploadSellerFilesRequest';
import { sellerFileValidationSchema } from '../../../../shared/schemas/sellerFile';
import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';
import { BankAccountDetailsDb } from '../../../db/bankAccountDetails';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';

export const uploadSellerFiles = async (seller: Partial<ISeller>) => {
    if ( !seller.userId ) return
    if ( !seller.paymeSellerId ) return

    const { identificationDocs } = await BankAccountDetailsDb.get(seller.userId);
    if (identificationDocs.length === 0) throw new NotImplementedError('The user has not any legal docs.');

    const sellerFiles: ISellerFile[] = [];

    await Promise.all(identificationDocs.map(
        async (
            {
                name,
                legalType,
                mimeType,
                downloadURL,
            }: IDocInfo
        ) => {
            const fileData = {
                name,
                type: legalType,
                url: downloadURL,
                mime_type: mimeType,
            };

            try {
                await validate(fileData, sellerFileValidationSchema);

                sellerFiles.push(fileData);
            } catch (err) {
                return;
            }
        }
    ));

    if (sellerFiles.length === 0)
        throw new NotImplementedError('The user has not any docs that are suitable for PayMe provider.');

    const body = {
        payme_client_key: await getClientKey(),
        seller_payme_id: seller.paymeSellerId,
        seller_files: sellerFiles,
        language: LANGUAGES.EN,
    };

    await validate(body, uploadSellerFilesRequestValidationSchema);

    logger.notice("Trying to upload seller documents (PayMe)...", { seller, identificationDocs })

    return (await paymePayOutProvider.uploadSellerFiles(body)); // check response and return accordingly? (err or success)
};
