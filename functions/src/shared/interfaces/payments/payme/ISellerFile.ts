import * as yup from "yup";
import { sellerFileValidationSchema } from "../../../schemas";

export type ISellerFile = yup.InferType<typeof sellerFileValidationSchema>;
