import { Price } from "../../shared/schemas/price"

export const formatPrice = (price: Price) => `${price.amount} ${price.currency}`