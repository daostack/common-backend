import * as yup from 'yup';

export const updateDiscussionDataValidationSchema = yup.object({
    discussionId: yup
      .string()
      .required(),
  
    messageOwner: yup
      .string()
      .required(),
  
    userId: yup
      .string()
      .required(),
});
