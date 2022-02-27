import { createPayoutLog } from '../business'

export const payoutEmailLogger = async (phase: string, emailPayload: any) => {
  let proposalId = emailPayload?.dynamicTemplateData?.proposalId
  let templateName = emailPayload?.templateName
  let description = ''
  
  if ( phase == 'try') {
    description = 'Trying to send email - ' + templateName
  }

  if ( phase == 'success') {
    description = 'Sent email successfuly - ' + templateName
  }

  if ( phase == 'fail') {
    description = 'Failed to send email - ' + templateName
  }

  createPayoutLog( { proposalId, description } )
    
  return;
};
