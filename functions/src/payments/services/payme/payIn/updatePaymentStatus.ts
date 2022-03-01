import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";


interface UpdatePaymentStatus {
    body: IPaymeCallbackUpdate,
    identifiers: {
        commonId: string,
        paymentId: string
    },
    query: {
        saveCard: boolean,
        contributionType: CONTRIBUTION
    }
}

export const updatePaymentStatus = async (payload: UpdatePaymentStatus) => {

    const { body, identifiers: { commonId, paymentId }, query } = payload;

    const { saveCard, contributionType } = query;




}
