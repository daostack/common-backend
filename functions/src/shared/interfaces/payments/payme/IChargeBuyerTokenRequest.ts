import * as yup from 'yup';
import { chargeBuyerTokenRequestValidationSchema } from '../../../schemas/chargeBuyerTokenRequest';

export type IChargeBuyerTokenRequest = yup.InferType<typeof chargeBuyerTokenRequestValidationSchema>;

