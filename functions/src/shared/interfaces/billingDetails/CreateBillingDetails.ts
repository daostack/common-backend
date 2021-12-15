import * as yup from 'yup';

export const createBillingDetailsValidationSchema = yup.object({
  
  cardName: yup.string().required(),

  city: yup.string().required(),

  country: yup.string().required(),

  address: yup.string().required(),

  postalCode: yup.string().required(),

  userId: yup.string().required(),

  idNumber: yup.string().when("country", {
  	is: "IL",
  	then: yup.string().required()
  })

});

export interface createBillingDetailsPayload extends yup.InferType<typeof createBillingDetailsValidationSchema> {
  
}