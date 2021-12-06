import * as yup from 'yup';

export const createVoteValidationScheme = yup.object({
    voterId: yup.string()
      .required(),
  
    proposalId: yup.string()
      .required()
      .uuid(),
  
    outcome: yup.string()
      .required()
      .oneOf(['rejected', 'approved'])
});
