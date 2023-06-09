import { IStub } from './IStub';

export interface IEmailTemplate {
    template: string;
    subject: string;
  
    emailStubs?: {
      [key: string]: IStub;
    };
  
    subjectStubs?: {
      [key: string]: IStub;
    };
}
