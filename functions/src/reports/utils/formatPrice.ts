import { LocaleString } from "../../shared/enums";
import { Price } from "../../shared/schemas";

export const formatPrice = (price: Price) =>
  (price.amount / 100).toLocaleString(LocaleString.il, {
    style: "currency",
    currency: price.currency,
  });
