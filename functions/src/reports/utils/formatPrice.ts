import { LocaleString } from "../../shared/enums/CURRENCIES"
import { Price } from "../../shared/schemas/price"

export const formatPrice = (price: Price) =>
    (price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: price.currency })

