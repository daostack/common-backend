export const shouldFail = async (
  func: Promise<any>,
  msg: string
): Promise<Awaited<typeof func>> => {
  const res = await func;

  if (!res.error) {
    throw new Error("Function call did not failed");
  }

  if (res.error.trim().startsWith(msg)) {
    throw new Error(
      `Function call did not failed with expected message. Expected: ${msg}. Received: ${res.error}`
    );
  }

  return res;
};
