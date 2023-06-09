import * as yup from "yup";
import { createSellerRequestValidationSchema } from "../../../schemas";

export type ISellerCreationRequest = yup.InferType<
  typeof createSellerRequestValidationSchema
>;
