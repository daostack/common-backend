import * as yup from "yup";
import { muteCommonValidationScheme } from "../schemas";

export type MutePayload = yup.InferType<typeof muteCommonValidationScheme>;
