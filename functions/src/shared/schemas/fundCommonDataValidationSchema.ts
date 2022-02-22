import * as yup from 'yup';
import { CONTRIBUTIONS } from '../enums/CONTRIBUTIONS';

export const fundCommonDataValidationSchema = yup.object({
              //add paymentId in the req.body
    userId: yup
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
