import * as yup from 'yup';
import { linkValidationSchema } from './linkValidationSchema';

export const createRequestToJoinValidationSchema = yup.object({
    commonId: yup.string().uuid().required(),
  
    proposerId: yup.string().required(),
  
    cardId: yup.string().optional(),
  
    description: yup.string().required(),
  
    funding: yup.number().required(),
  
    links: yup.array(linkValidationSchema).optional(),
  
    ipAddress: yup.string().required(),
});
