import * as yup from 'yup';

const isDistrictRequired = (country: string): boolean =>
  country === 'US' || country === 'CA';

export const billingDetailsValidationSchema = yup.object({
  name: yup
    .string()
    .matches(/^[a-zA-Z'. ]*$/, 'You name can only contain latin characters and spaces.')
    .test('Must provide at least two names', 'You must provide your fist and last name', (value) => {
      return value?.split(' ').length >= 2;
    })
    .required(),

  city: yup
    .string()
    .required(),

  country: yup
    .string()
    .required(),

  line1: yup
    .string()
    .required(),

  line2: yup
    .string(),

  district: yup
    .string()
    .when('country', {
      is: isDistrictRequired,
      then: yup.string().required()
    }),

  postalCode: yup
    .string()
    .required()
});

export const bankAccountValidationSchema = yup.object({
  name: yup
    .string(),

  city: yup
    .string()
    .required(),

  country: yup
    .string()
    .required(),

  line1: yup
    .string(),

  line2: yup
    .string(),

  district: yup
    .string()
    .when('country', {
      is: isDistrictRequired,
      then: yup.string().required()
    })
});