import {
    ChargeBuyerTokenResponse,
    ChargeBuyerToken,
    ChargeBuyerTokenValidationSchema
} from "../../../../shared/interfaces/payments/payme/ChargeBuyerTokenResponse";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { validate } from '../../../../util/validate';
import { ArgumentError } from "../../../../util/errors";

import { proposalDb } from "../../../../proposals/database";
import { userDb } from "../../../../users/database";
import { cardDb } from "functions/src/circlepay/cards/database";

export const chargeBuyerToken = async (proposalId: string): Promise<ChargeBuyerTokenResponse> => {

    const {
        proposerId,
        // transactionId
    } = await proposalDb.getProposal(proposalId);

    const { id: userId } = await userDb.get(proposerId);

    const buyerToken = await cardDb.get(userId) // what if user has multiple cards?
    
    
    const data: ChargeBuyerToken = {

    }

    try {
        await validate(data, ChargeBuyerTokenValidationSchema);
    } catch (e) {
        throw new ArgumentError(e);
    }

    return await paymePayInProvider.chargeBuyerToken(data);
}