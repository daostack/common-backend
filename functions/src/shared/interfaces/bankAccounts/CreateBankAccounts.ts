import * as yup from 'yup';

export const createBankAccountValidationSchema = yup.object({
  
  bankName: yup.string().required(),

  branchNumber: yup.number().required(),

  accountNumber: yup.number().required(),

  userId: yup.string().required(),

});

export interface createBankAccoutPayload extends yup.InferType<typeof createBankAccountValidationSchema> {
  
}