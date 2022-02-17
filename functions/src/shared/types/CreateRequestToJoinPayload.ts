import * as yup from "yup";
import { createRequestToJoinValidationSchema } from "../schemas/createRequestToJoinValidationSchema";

export type CreateRequestToJoinPayload = yup.InferType<
  typeof createRequestToJoinValidationSchema
>;
