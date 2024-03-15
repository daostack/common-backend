import type { ConnectionOptions } from "@taskforcesh/bullmq-pro";

export const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST || "localhost",
  port: +(process.env.REDIS_PORT || 6379),
  username: process.env.REDIS_USERNAME || "default",
  password: process.env.REDIS_PASSWORD || "",
  db: process.env.REDIS_DB ? +process.env.REDIS_DB : undefined,
};
