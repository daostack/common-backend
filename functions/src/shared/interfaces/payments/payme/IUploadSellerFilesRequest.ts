import * as yup from 'yup';
import { uploadSellerFilesRequestValidationSchema } from '../../../schemas/uploadSellerFilesRequest';

export type IUploadSellerFilesRequest = yup.InferType<typeof uploadSellerFilesRequestValidationSchema>;
