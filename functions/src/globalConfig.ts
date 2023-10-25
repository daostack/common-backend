import { env } from "./shared/configs";
import { setGlobalOptions } from "firebase-functions/v2/options";

setGlobalOptions({
  region: env.functions.defaultRegion[0],
  timeoutSeconds: 540,
});
