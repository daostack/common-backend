import * as yup from 'yup';
import { DocInfoValidationSchema } from '../../schemas/DocInfo';

export interface IDocInfo extends yup.InferType<typeof DocInfoValidationSchema> {};
