import * as yup from 'yup';
import { MODERATION_TYPES } from '../enums';

export const showContentDataValidationScheme = yup.object({
    itemId: yup.string().required(),
    type: yup.string()
        .oneOf(Object.values(MODERATION_TYPES)).required(),
});
