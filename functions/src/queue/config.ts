import type { ConnectionOptions } from "@taskforcesh/bullmq-pro";
import { env } from "../shared/configs";

export const connection: ConnectionOptions = env.bullmq.connection;
