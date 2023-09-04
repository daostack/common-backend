import * as yup from "yup";
import { followCommonValidationScheme } from "../schemas";

export type FollowPayload = yup.InferType<typeof followCommonValidationScheme>;
