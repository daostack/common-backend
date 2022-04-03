import { createPayoutLog } from '../business'
import { SEND_EMAIL_PHASE } from '../../shared/enums/SEND_EMAIL_PHASE';

export const payoutEmailLogger = async (phase: string, emailPayload: any) => {
  let proposalId = emailPayload?.dynamicTemplateData?.proposalId
  let templateName = emailPayload?.templateName
  let description = ''
  
  if ( phase == SEND_EMAIL_PHASE.BEGIN) {
    description = 'Trying to send email - ' + templateName
  }

  if ( phase == SEND_EMAIL_PHASE.SUCCESS) {
    description = 'Sent email successfuly - ' + templateName
  }

  if ( phase == SEND_EMAIL_PHASE.FAILURE) {
    description = 'Failed to send email - ' + templateName
  }

  createPayoutLog( { proposalId, description, data: { emailPayload } } )
    
  return;
};
