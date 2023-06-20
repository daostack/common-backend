import * as yup from "yup";
import { chargeBuyerTokenRequestValidationSchema } from "../../../schemas";

export type IChargeBuyerTokenRequest = yup.InferType<
  typeof chargeBuyerTokenRequestValidationSchema
>;
