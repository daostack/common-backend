export const payoutEmailLogger = async (phase: string, emailPayload: any) => {
  let proposalId = emailPayload?.dynamicTemplateData?.proposalId
  let templateName = emailPayload?.templateName

  console.log(phase, proposalId, templateName);
  
  // payloadLog
  
  return;
};
