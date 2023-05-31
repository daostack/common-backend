import { Link , Price } from "../../schemas";

export interface PaymentLink {
    url: Link,
    paymentId: string,
    userId: string,
    commonId?: string,
    price?: Price
}