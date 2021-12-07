import * as yup from 'yup';
import { MODERATION_TYPES } from '../enums/MODERATION_TYPES';

export const reportContentDataValidationScheme = yup.object({
    moderationData: yup.object({
      reasons: yup.string().required(),
      moderatorNote: yup.string().required(),
      itemId: yup.string().required(),
    }).required(),
    commonId: yup.string().required(),
    userId: yup.string().required(),
    type: yup.string()
       .oneOf(Object.values(MODERATION_TYPES)),
});
