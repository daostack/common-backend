import { RuntimeOptions } from "firebase-functions/v1";
import { ENVIRONMENTS } from "../enums/ENVIRONMENTS";
import { env } from "./env";

export const VPC_CONNECTOR: RuntimeOptions = {
    vpcConnector: env.vpcConnector,
    vpcConnectorEgressSettings: 'PRIVATE_RANGES_ONLY'
}

export const RUNTIME_OPTIONS: RuntimeOptions = {
    timeoutSeconds: 540,
    ...(env.environment === ENVIRONMENTS.PRODUCTION && { minInstances: 1 })
};
