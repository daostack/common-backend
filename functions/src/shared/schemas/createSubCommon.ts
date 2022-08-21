import { string, object } from 'yup';


export const createSubCommon = object({
  userId: string().uuid().required(),

  commonId: string().uuid().required(),

  circleId: string().uuid().required(),

}).strict(true).noUnknown(true);
