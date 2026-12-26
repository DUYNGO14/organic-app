import { demoBatches } from "@/fixtures/products/traceability.data";
import { useQuery } from "@tanstack/react-query";
function getTraceabilityBatch(batchCode: string) {
  return Promise.resolve(demoBatches.find(({ code }) => code === batchCode) ?? null);
}

export function useTraceabilityBatch(batchCode: string) {
  return useQuery({
    queryKey: ["traceability-batch", batchCode],
    queryFn: () => getTraceabilityBatch(batchCode),
    networkMode: "always",
  });
}
