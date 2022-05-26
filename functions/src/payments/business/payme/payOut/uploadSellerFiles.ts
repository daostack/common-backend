import { CommonError, NotImplementedError } from '../../../../util/errors';
import { ISellerFile } from '../../../../shared/interfaces/payments/payme/ISellerFile';
import { IDocInfo } from '../../../../shared/interfaces/payments/IDocInfo';
import { LANGUAGES } from '../../../../shared/enums/payme/LANGUAGES';
import { validate } from '../../../../util/validate';
import { uploadSellerFilesRequestValidationSchema } from '../../../../shared/schemas/uploadSellerFilesRequest';
import { sellerFileValidationSchema } from '../../../../shared/schemas/sellerFile';
import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';
import { CommonError } from "../../../../util/errors";

export const uploadSellerFiles = async (seller: Partial<ISeller>) => {
    if (!seller.userId) throw new NotImplementedError('No userId for this seller.');

    if (!seller.paymeSellerId) throw new NotImplementedError('Seller does not have a payme-seller-id.');

    const bankAccountDetails = await BankAccountDetailsDb.get(seller.userId);
    if (!seller) throw new CommonError("Seller bankAccountDetails was not found", { userId: seller.userId })

    const identificationDocs = bankAccountDetails.identificationDocs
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
