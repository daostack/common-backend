
import { sendMailDynamicTemplate } from "../../notification/utils/mailer";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";

sendMailDynamicTemplate({
    dest: 'ariel@daostack.io',
    bcc: [],
    templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
    dynamicTemplateData: {
        "proposerName": 'sir',
        "proposalTitle": 'hello sirs',
        "commonName": 'redeem here',
        "proposalLink": 'sir.com'
    }
})
