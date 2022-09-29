import { CommonError, NotImplementedError } from '../../../../util/errors';
import { ISellerFile } from '../../../../shared/interfaces/payments/payme/ISellerFile';
import { DocInfo } from '../../../../shared/interfaces/payments/DocInfo';
import { LANGUAGES } from '../../../../shared/enums/payme/LANGUAGES';
import { uploadSellerFilesRequestValidationSchema } from '../../../../shared/schemas/uploadSellerFilesRequest';
import { sellerFileValidationSchema } from '../../../../shared/schemas/sellerFile';
import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';
import { sellerDb } from '../../../db/sellers';

export const uploadSellerFiles = async (userId: string) => {

    const seller = await sellerDb.get({ userId }, true)

    if (!seller.userId) throw new NotImplementedError('No userId for this seller.');

    if (!seller.paymeSellerId) throw new NotImplementedError('Seller does not have a payme-seller-id.');

    const { identificationDocs } = await BankAccountDetailsDb.get(seller.userId);
    if (!identificationDocs?.length) throw new NotImplementedError('The user has not any legal docs.');

    const sellerFiles: ISellerFile[] = [];

    await Promise.all(identificationDocs.map(
        async (
            {
                name,
                legalType,
                mimeType,
                downloadURL,
            }: DocInfo
        ) => {
            const fileData = {
                name,
                type: legalType,
                url: downloadURL,
                mime_type: mimeType,
            };

            try {
                const validatedFileData = await sellerFileValidationSchema.validate(fileData);

                sellerFiles.push(validatedFileData);
            } catch (err) {
                throw new CommonError("Could not validate seller files", {
                    file: {
                        name,
                        legalType,
                        mimeType,
                        downloadURL
                    },
                    seller
                })
            }
        }
    ));

    if (!sellerFiles.length)
        throw new NotImplementedError('The user has not any docs that are suitable for PayMe provider.');

    const body = {
        payme_client_key: await getClientKey(),
        seller_payme_id: seller.paymeSellerId,
        seller_files: sellerFiles,
        language: LANGUAGES.EN,
    };

    const validatedSellerFiles = await uploadSellerFilesRequestValidationSchema.validate(body);

    logger.notice("Trying to upload seller documents (PayMe)...", { seller, identificationDocs })

    return await paymePayOutProvider.uploadSellerFiles(validatedSellerFiles);
}