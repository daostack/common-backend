import * as yup from "yup";
import { chargeBuyerTokenRequestValidationSchema } from "../../../schemas/chargeBuyerTokenRequestValidationSchema";

export type IChargeBuyerTokenRequest = yup.InferType<
  typeof chargeBuyerTokenRequestValidationSchema
>;
