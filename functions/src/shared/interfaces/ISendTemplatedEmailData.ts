import { EMAIL_TEMPLATES } from '../enums/EMAIL_TEMPLATES';

export interface ISendTemplatedEmailData {
    templateKey: keyof typeof EMAIL_TEMPLATES,
    emailStubs?: any,
    subjectStubs?: any,
    to: string | string[],
    from?: string,
    bcc?: string,
}
