import * as yup from 'yup';
import { PERMISSION } from '../enums/PERMISSION';

export const addPermissionDataValidationScheme = yup.object({
    commonId: yup.string().required(),
    userId: yup.string().required(),
    role: yup.string()
      .oneOf(Object.values(PERMISSION)),
    requestByUserId: yup.string().required(),
});
