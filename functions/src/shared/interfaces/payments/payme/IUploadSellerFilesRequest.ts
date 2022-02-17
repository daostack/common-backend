import * as yup from "yup";
import { uploadSellerFilesRequestValidationSchema } from "../../../schemas/uploadSellerFilesRequestValidationSchema";

export type IUploadSellerFilesRequest = yup.InferType<
  typeof uploadSellerFilesRequestValidationSchema
>;
