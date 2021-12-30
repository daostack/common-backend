import * as yup from 'yup';
import { sellerFileValidationSchema } from '../../../schemas/sellerFileValidationSchema';

export type ISellerFile = yup.InferType<typeof sellerFileValidationSchema>;
