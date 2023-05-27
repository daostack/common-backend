import axios from 'axios'
import { env } from '../../../shared/configs'
import { disableBackgroundTriggers, enableBackgroundTriggers } from './backgroundTriggers'

export const resetFirestoreDb = async () => {
    /** DO NOT DELETE */
    if (!process.env.FIRESTORE_EMULATOR_HOST) {
        throw new Error('Test can only run on emulator. It will delete all current data')
    }
    await disableBackgroundTriggers()
    await axios.delete(
        `http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${env.secretManagerProject}/databases/(default)/documents`,
        { headers: { Authorization: 'Bearer owner' } }
    )
    // This is slow. https://github.com/firebase/firebase-tools/issues/4734
    await enableBackgroundTriggers();
}
