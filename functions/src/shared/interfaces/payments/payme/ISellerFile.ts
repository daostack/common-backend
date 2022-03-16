import * as yup from 'yup';
import { sellerFileValidationSchema } from '../../../schemas/sellerFile';

export type ISellerFile = yup.InferType<typeof sellerFileValidationSchema>;
