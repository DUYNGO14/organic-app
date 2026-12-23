export type ProductUploadAsset = { uri: string; fileName?: string | null; mimeType?: string | null; size?: number; assetId?: string | null; fingerprint?: string };
export type ProductUploadJob = {
  key: string; target: string; categoryId?: string; asset: ProductUploadAsset; privateFile: boolean;
  status: 'checking' | 'queued' | 'uploading' | 'ready' | 'failed'; mediaId?: string; error?: string;
  selectionOrder?: number; selectedAt?: number; failureStage?: 'checking' | 'uploading';
};
export type ProductUploadSnapshot = { jobs: ProductUploadJob[]; picking?: string };
export type ProductUploadDependencies = {
  identify?: (asset: ProductUploadAsset, signal: AbortSignal) => Promise<ProductUploadAsset>;
  duplicate?: (job: ProductUploadJob) => void;
  upload: (asset: ProductUploadAsset, privateFile: boolean, signal: AbortSignal) => Promise<{ id: string }>;
  commit: (target: string, categoryId: string | undefined, ready: ProductUploadJob[], managed: Set<string>) => void;
  errorMessage: (error: unknown) => string;
};

export function pendingProductUploads(snapshot: ProductUploadSnapshot) {
  const counts: Record<string, number> = {};
  for (const job of snapshot.jobs) if (job.status === 'checking' || job.status === 'queued' || job.status === 'uploading') counts[job.target] = (counts[job.target] ?? 0) + 1;
  return counts;
}
