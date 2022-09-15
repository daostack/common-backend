import { object, string } from 'yup';


export const commonUpdateDataValidationScheme = object({
  commonId: string()
    .required(),

  userId: string()
    .required(),

  changes: object({
    name: string().optional(),
    byline: string().optional(),
    description: string().optional(),
    image: string().url().optional(),
    links: string().url().optional(),
  }).required(),
});
