import { UpdatePaymentStatusReqPayload } from "../../../../shared/interfaces/payments/payme/UpdatePaymentStatus";

export const updatePaymentStatus = async (body: UpdatePaymentStatusReqPayload) => {

    return new Promise((res, rej) => res(body));
}