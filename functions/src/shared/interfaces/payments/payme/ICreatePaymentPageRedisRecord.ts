import { Price } from "../../../schemas/price"

export interface ICreatePaymentPageRedisRecord {
    userId: string
    commonId?: string
    price?: Price
}
