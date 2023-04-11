import { CommonsCollection } from './CommonsCollection';
import { Common } from '../../../shared/interfaces/commons/Common';


export const list = async () => {
    const commons = await CommonsCollection.get();
    return commons.docs.map(doc => doc.data() as Common);
}

