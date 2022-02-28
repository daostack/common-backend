import * as yup from 'yup';
import { CONTRIBUTIONS } from '../enums/CONTRIBUTIONS';

export const fundCommonDataValidationSchema = yup.object({
    userId: yup
      .string()
      .required(),

    paymentId: yup
      .string()
      .required(),

    cardId: yup
      .string()
      .required(),

    commonId: yup
      .string()
      .required(),

    fundingType: yup
      .string()
      .oneOf(Object.values(CONTRIBUTIONS))
      .required(),

    fundingAmount: yup
      .number()
      .required()
});
