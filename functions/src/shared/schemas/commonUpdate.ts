import { object, string } from 'yup';


export const commonUpdateDataValidationScheme = object({
  commonId: string()
    .required(),

  userId: string()
    .required(),

  changes: object({
    name: string().optional(),

    metadata: object({
      byline: string().optional(),
      description: string().optional()
    }),
    image: string()
      .url()
      .optional()
  })
});
