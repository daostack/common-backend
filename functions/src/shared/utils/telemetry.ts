import * as opentelemetry from "@opentelemetry/api";

export function getDefaultTracer() {
  const tracer = opentelemetry.trace.getTracer("@opentelemetry/sdk-node");
  return tracer;
}
