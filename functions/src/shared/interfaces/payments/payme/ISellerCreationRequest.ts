import * as yup from "yup";
import { createSellerRequestValidationSchema } from "../../../schemas/createSellerRequestValidationSchema";

export type ISellerCreationRequest = yup.InferType<
  typeof createSellerRequestValidationSchema
>;
