
import { commonRouter } from '../../util';
import { cancel } from '../controllers'

export const routerCancel = commonRouter();

routerCancel.post('/cancel', cancel)

