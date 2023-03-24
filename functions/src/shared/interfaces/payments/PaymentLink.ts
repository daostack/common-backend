import { Link } from "../../schemas/link";
import { Price } from "../../schemas/price";

export interface PaymentLink {
    url: Link,
    paymentId: string,
    userId: string,
    commonId?: string,
    price?: Price
}