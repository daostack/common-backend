import { RuntimeOptions } from "firebase-functions/v1";
import { env } from "./env";

export const VPC_CONNECTOR: RuntimeOptions = {
    vpcConnector: env.vpcConnector,
    vpcConnectorEgressSettings: 'PRIVATE_RANGES_ONLY'
}

export const RUNTIME_OPTIONS: RuntimeOptions = {
    timeoutSeconds: 540,
};
