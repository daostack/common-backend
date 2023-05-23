import '../settings'
import { resetEnvironment } from './utils/reset';

export default async function setup() {
    await resetEnvironment();
}
