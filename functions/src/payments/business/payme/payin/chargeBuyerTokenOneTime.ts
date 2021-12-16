import { v4 } from "uuid";
import { validate } from '../../../../util/validate';

import {
    IChargeBuyerTokenResponse
} from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";
import {
    IChargeBuyerTokenRequest,
    IChargeBuyerTokenRequestValidationSchema
} from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest";
import { IJoinRequestProposal } from "../../../../shared/interfaces/IJoinRequestProposal";
import { CURRENCIES } from "../../../../shared/enums/CURRENCIES";

import { ArgumentError, CommonError } from "../../../../util/errors";

import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey } from '../../../providers/payme/utils';

import { proposalDb } from "../../../../proposals/database";
import { userDb } from "../../../../users/database";
import { paymentDb } from "../../../db/payments";
import { commonDb } from "../../../../common/database";

const generateProductName = (firstName, lastName, Common) =>
    `Join request for ${firstName} ${lastName} - Common ${Common}`

export const chargeBuyerToken = async (proposalId: string): Promise<IChargeBuyerTokenResponse> => {

    const proposal = await proposalDb.getProposal(proposalId);

    if (proposal.type !== 'join') {
        throw new CommonError('Proposal type is not join.')
    }

    const { join: { payments, fundingType }, commonId, proposerId } = proposal as IJoinRequestProposal;

    if (fundingType !== 'one-time') {
        throw new CommonError('Proposal type is not `one-time`.')
    }

    const [ payment ] = payments;

    const { cardId, amount: { amount } } = await paymentDb.get(payment);

    const { name: commonName } = await commonDb.get(commonId)

    const { firstName, lastName } = await userDb.get(proposerId);

    const data: IChargeBuyerTokenRequest = {
        seller_payme_id: await getSellerStoreKey(),
        sale_price: amount,
        currency: CURRENCIES.ILS,
        product_name: generateProductName(firstName, lastName, commonName),
        buyer_key: cardId,
        transaction_id: v4(),
        market_fee: 0
    }

    console.log('chargeBuyerToken business data', data);

    try {
        await validate(data, IChargeBuyerTokenRequestValidationSchema);
    } catch (e) {
        throw new ArgumentError(e);
    }

    return await paymePayInProvider.chargeBuyerToken(data);
}