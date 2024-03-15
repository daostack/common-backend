import { ConnectPro } from "@taskforcesh/connector-pro";

ConnectPro(
  "My Connection",
  "1f6a8007-a8bb-4133-89a6-2831e7a15e77",
  // IORedis options
  {
    host: "localhost",
    port: 6379,
  },
  // Options
  {}
);
