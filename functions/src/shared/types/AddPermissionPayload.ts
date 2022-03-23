import * as yup from 'yup';
import { addPermissionDataValidationScheme } from '../schemas/addPermission';

export type AddPermissionPayload = yup.InferType<typeof addPermissionDataValidationScheme>;
