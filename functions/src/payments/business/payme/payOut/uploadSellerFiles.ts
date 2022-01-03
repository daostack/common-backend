import { proposalDb } from '../../../../proposals/database';
import { NotFoundError, NotImplementedError } from '../../../../util/errors';
import { ISellerFile } from '../../../../shared/interfaces/payments/payme/ISellerFile';
import { IDocInfo } from '../../../../shared/interfaces/payments/IDocInfo';
import { LANGUAGES } from '../../../../shared/enums/payme/LANGUAGES';
import { validate } from '../../../../util/validate';
import { uploadSellerFilesRequestValidationSchema } from '../../../../shared/schemas/uploadSellerFilesRequestValidationSchema';
import { sellerFileValidationSchema } from '../../../../shared/schemas/sellerFileValidationSchema';
import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';
import { BankAccountDetailsDb } from '../../../db/bankAccountDetails';

export const uploadSellerFiles = async (proposalId: string) => {
    const proposal = await proposalDb.getFundingRequest(proposalId);

    if (!proposal) throw new NotFoundError('proposal', proposalId);

    const { identificationDocs } = await BankAccountDetailsDb.get(proposal.proposerId);

    // pull seller id that payme returns from sellers collection and validate it's the same one?

    if (identificationDocs.length === 0) throw new NotImplementedError('The proposal has not any legal docs.');

    const sellerFiles: ISellerFile[] = [];

    identificationDocs.map(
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
            } catch(err) {
                return;
            }
        }
    );

    if (sellerFiles.length === 0)
        throw new NotImplementedError('The proposal has not any docs that are suitable for PayMe provider.');

    const body = {
        payme_client_key: await getClientKey(),
        seller_payme_id: '',    // inject seller id of user we're trying to validate
        seller_files: sellerFiles,
        language: LANGUAGES.EN,
    };

    await validate(body, uploadSellerFilesRequestValidationSchema);

    return (await paymePayOutProvider.uploadSellerFiles(body)); // check response and return accordingly? (err or success)
};
