import * as yup from 'yup';

// The validation schema for creating a discussion
export const createDiscussionMessageDataValidationScheme = yup.object({

  text: yup.string().required(),

  ownerId: yup.string().required(),

  commonId: yup.string().required(),
  
  discussionId: yup.string().required(),


});
