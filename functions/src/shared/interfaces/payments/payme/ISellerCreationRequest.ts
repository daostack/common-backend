import * as yup from 'yup';
import { createSellerRequestValidationSchema } from '../../../schemas/createSellerRequest';

export type ISellerCreationRequest = yup.InferType<typeof createSellerRequestValidationSchema>;
