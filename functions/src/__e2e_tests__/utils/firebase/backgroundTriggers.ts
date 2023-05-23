import axios from 'axios';

export async function enableBackgroundTriggers() {
  await axios.put('http://localhost:4400/functions/enableBackgroundTriggers')
}

export async function disableBackgroundTriggers() {
  await axios.put('http://localhost:4400/functions/disableBackgroundTriggers')
}

