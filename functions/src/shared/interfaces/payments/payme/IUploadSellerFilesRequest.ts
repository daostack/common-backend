import * as yup from "yup";
import { uploadSellerFilesRequestValidationSchema } from "../../../schemas";

export type IUploadSellerFilesRequest = yup.InferType<
  typeof uploadSellerFilesRequestValidationSchema
>;
