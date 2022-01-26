import payload from './ServiceAccount.json';
import { ServiceAccountJSON } from './types';
export const { project_id: projectId } = payload as ServiceAccountJSON;
export const serviceAccount = payload;