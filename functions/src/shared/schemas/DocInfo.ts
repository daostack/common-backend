import { object, string, number } from "yup";
import { price } from "./price";

/**
 * a generic schema for an uploaded legal doc (i.e social id, bank confirmation, invoice, etc.)
 */
export const DocInfoValidationSchema = object({
  //file's name
  name: string().required(),

  //legal doc's type by the PayMe gradation (1-28)
  legalType: number().min(1).max(28).required(),

  //how much money is charged (per invoice if exists) - if it's an id doc amount won't exist so keep this optional
  amount: price.default(null).notRequired(),

  //file's format
  mimeType: string()
    .oneOf([
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/gif",
      "application/msword",
    ])
    .required(),

  //signed link for downloading from the Firebase Cloud Storage
  downloadURL: string().url().required(),
});
