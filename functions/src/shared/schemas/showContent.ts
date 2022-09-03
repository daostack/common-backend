import * as yup from 'yup';
import { MODERATION_TYPES } from '../enums/MODERATION_TYPES';

export const showContentDataValidationScheme = yup.object({
    itemId: yup.string().required(),
    commonId: yup.string().required(),
    userId: yup.string().required(),
    type: yup.string()
        .oneOf(Object.values(MODERATION_TYPES)).required(),
});
