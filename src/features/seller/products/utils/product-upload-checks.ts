import { sameProductUpload } from '@/features/seller/products/utils/product-upload-duplicates';
import type { ProductUploadAsset, ProductUploadDependencies, ProductUploadJob } from '@/features/seller/products/types/product-upload.types';

/** Shares identity reads across selections; only native reads/downloads occupy a slot. */
export class ProductUploadChecks {
  private pending = new Map<string, { controller: AbortController; result: Promise<ProductUploadAsset> }>();
  private waiting: (() => void)[] = [];
  private active = 0;
  private deps: ProductUploadDependencies;
  private jobs: () => ProductUploadJob[];
  private identified: (key: string, asset: ProductUploadAsset) => void;
  constructor(deps: ProductUploadDependencies, jobs: () => ProductUploadJob[], identified: (key: string, asset: ProductUploadAsset) => void) {
    this.deps = deps; this.jobs = jobs; this.identified = identified;
  }
  cancel(key: string) { this.pending.get(key)?.controller.abort(); this.pending.delete(key); }
  clear() { for (const key of this.pending.keys()) this.cancel(key); }
  async prepare(job: ProductUploadJob) {
    const started = Date.now();
    const asset = await this.identity(job);
    const previous = this.jobs().filter(other => other.target === job.target && (other.selectionOrder ?? 0) < (job.selectionOrder ?? 0) && !!other.asset.uri);
    const results = await Promise.allSettled(previous.map(other => this.identity(other)));
    let duplicate = false;
    results.forEach((result, index) => {
      if (!this.jobs().some(other => other.key === previous[index].key)) return;
      if (result.status === 'rejected') throw result.reason;
      if (sameProductUpload(asset, result.value)) duplicate = true;
    });
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.debug('[product-media] check', { milliseconds: Date.now() - started });
    return { asset, duplicate };
  }
  private identity(job: ProductUploadJob): Promise<ProductUploadAsset> {
    if (job.asset.fingerprint || !this.deps.identify) return Promise.resolve(job.asset);
    const cached = this.pending.get(job.key);
    if (cached) return cached.result;
    const controller = new AbortController();
    const result = this.read(job, controller);
    this.pending.set(job.key, { controller, result });
    return result;
  }
  private async read(job: ProductUploadJob, controller: AbortController) {
    await new Promise<void>(resolve => {
      const start = () => { this.active++; resolve(); };
      if (this.active < 2) start(); else this.waiting.push(start);
    });
    try {
      if (controller.signal.aborted) throw new Error('Đã hủy kiểm tra ảnh.');
      const asset = await this.deps.identify!(job.asset, controller.signal);
      if (controller.signal.aborted) throw new Error('Đã hủy kiểm tra ảnh.');
      this.identified(job.key, asset);
      return asset;
    } catch (error) {
      if (this.pending.get(job.key)?.controller === controller) this.pending.delete(job.key);
      throw error;
    } finally { this.active--; this.waiting.shift()?.(); }
  }
}
