import { ISendTemplatedEmailData } from '../interfaces/ISendTemplatedEmailData';

export type SendTemplatedEmail = (data: ISendTemplatedEmailData) => Promise<void>;
