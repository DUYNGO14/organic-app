
export function waitForTimeoutOrAbort(milliseconds: number, signal: AbortSignal) {
  return new Promise<"timeout" | "aborted">((resolve) => {
    if(signal.aborted) {
      resolve("aborted");
      return;
    }
    const finish = (result: "timeout" | "aborted") => {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      resolve(result);
    };
    const onAbort = () => finish("aborted");
    const timer = setTimeout(() => finish("timeout"), milliseconds);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
