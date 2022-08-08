import * as yup from 'yup';
import { DocInfoValidationSchema } from '../../schemas/DocInfo';

export type DocInfo = yup.InferType<typeof DocInfoValidationSchema>;
