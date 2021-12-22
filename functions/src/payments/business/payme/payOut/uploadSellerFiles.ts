import { proposalDb } from '../../../../proposals/database';
import { NotFoundError, NotImplementedError } from '../../../../util/errors';
import { ISellerFile } from '../../../../shared/interfaces/payments/payme/ISellerFile';
import { ILegalDocInfo } from '../../../../shared/interfaces/payments/ILegalDocInfo';
import { LANGUAGES } from '../../../../shared/enums/payme/LANGUAGES';
import { validate } from '../../../../util/validate';
import { uploadSellerFilesRequestValidationSchema } from '../../../../shared/schemas/uploadSellerFilesRequestValidationSchema';
import { sellerFileValidationSchema } from '../../../../shared/schemas/sellerFileValidationSchema';
import { getClientKey, getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';

export const uploadSellerFiles = async (proposalId: string) => {
    const proposal = await proposalDb.getProposal(proposalId);

    if (!proposal) throw new NotFoundError('proposal', proposalId);

    const proposalLegalDocs = proposal.legalDocsInfo;

    if (proposalLegalDocs.length === 0) throw new NotImplementedError('The proposal has not any legal docs.');

    const sellerFiles: ISellerFile[] = [];

    await proposalLegalDocs.map(
        async (
            {
                name,
                legalType,
                mimeType,
                downloadURL,
            }: ILegalDocInfo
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
        seller_payme_id: '',// TODO: will contain the seller id that we want to validate
        seller_files: sellerFiles,
        language: LANGUAGES.EN,
    };

    await validate(body, uploadSellerFilesRequestValidationSchema);

    return (await paymePayOutProvider.uploadSellerFiles(body));
};
