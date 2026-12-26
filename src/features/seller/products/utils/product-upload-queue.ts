import { newProductId } from '@/features/seller/products/utils/product-draft';
import type { ProductUploadAsset, ProductUploadDependencies, ProductUploadJob, ProductUploadSnapshot } from '@/features/seller/products/types/product-upload.types';
import { uniqueProductUploads } from '@/features/seller/products/utils/product-upload-duplicates';
import { ProductUploadChecks } from '@/features/seller/products/utils/product-upload-checks';

export class ProductUploadQueue {
  private state: ProductUploadSnapshot = { jobs: [] };
  private listeners = new Set<() => void>();
  private active = new Map<string, AbortController>();
  private managed = new Map<string, Set<string>>();
  private closed = false;
  private picker?: symbol;
  private pickerController?: AbortController;
  private deps: ProductUploadDependencies;
  private checks: ProductUploadChecks;
  private sequence = 0;
  constructor(deps: ProductUploadDependencies, initial: { id: string; uri?: string }[] = []) {
    this.deps = deps; this.checks = new ProductUploadChecks(deps, () => this.state.jobs, (key, asset) => this.identify(key, asset)); this.seed(initial);
  }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  get blocked() { return !!this.state.picking || this.state.jobs.some(job => job.status !== 'ready'); }
  activate() { this.closed = false; this.pump(); }
  deactivate() {
    this.closed = true; this.picker = undefined;
    this.pickerController?.abort(); this.pickerController = undefined;
    this.checks.clear();
    for (const controller of this.active.values()) controller.abort();
    this.state = { jobs: this.state.jobs.filter(job => job.status === 'ready') };
  }
  private seed(initial: { id: string; uri?: string }[]) {
    this.managed.set('mediaIds', new Set(initial.map(image => image.id)));
    this.state = { jobs: initial.map(image => ({ key: newProductId(), selectionOrder: this.sequence++, target: 'mediaIds', asset: { uri: image.uri ?? '' }, privateFile: false, status: 'ready', mediaId: image.id })) };
  }
  reset(initial: { id: string; uri?: string }[]) {
    const closed = this.closed; this.deactivate(); this.managed.clear(); this.seed(initial); this.closed = closed; this.publish();
  }
  beginPick(target: string) {
    if (this.closed || this.picker) return;
    this.picker = Symbol(target); this.pickerController = new AbortController(); this.state = { ...this.state, picking: target }; this.publish();
    return this.picker;
  }
  isPicking(token: symbol) { return !this.closed && this.picker === token; }
  pickerSignal(token: symbol) { return this.picker === token ? this.pickerController?.signal : undefined; }
  endPick(token: symbol) {
    if (this.picker !== token) return;
    this.pickerController?.abort();
    this.picker = undefined; this.pickerController = undefined; this.state = { ...this.state, picking: undefined }; this.publish();
  }
  remaining(target: string, max: number, existing: number) {
    return Math.max(0, max - existing - this.state.jobs.filter(job => job.target === target && job.status !== 'ready').length);
  }
  add(target: string, assets: ProductUploadAsset[], max: number, existing: number, categoryId?: string, privateFile = false) {
    if (this.closed) return;
    const unique = uniqueProductUploads(assets, this.state.jobs.filter(job => job.target === target).map(job => job.asset));
    const jobs: ProductUploadJob[] = unique.assets.slice(0, this.remaining(target, max, existing)).map(asset => ({ key: newProductId(), selectionOrder: this.sequence++, selectedAt: Date.now(), target, categoryId, asset, privateFile, status: this.deps.identify ? 'checking' : 'queued' }));
    this.state = { ...this.state, jobs: [...this.state.jobs, ...jobs] }; this.publish();
    for (const job of jobs) if (job.status === 'checking') void this.check(job);
    this.pump();
    return { duplicates: unique.duplicates };
  }
  identify(key: string, asset: ProductUploadAsset) { this.replace(key, { asset }); this.publish(); }
  remove(key: string, commit = true) {
    const job = this.state.jobs.find(item => item.key === key);
    if (!job) return false;
    this.active.get(key)?.abort();
    this.checks.cancel(key);
    if (!commit && job.mediaId) this.managed.get(job.target)?.delete(job.mediaId);
    this.state = { ...this.state, jobs: this.state.jobs.filter(item => item.key !== key) };
    this.publish(commit ? job.target : undefined, job.categoryId); this.pump(); return true;
  }
  removeMedia(target: string, id: string) {
    const job = this.state.jobs.find(item => item.target === target && item.mediaId === id);
    return job ? this.remove(job.key) : false;
  }
  retry(key: string) {
    const job = this.state.jobs.find(item => item.key === key);
    if (this.closed || job?.status !== 'failed') return;
    const status = job.failureStage === 'checking' ? 'checking' : 'queued';
    this.replace(key, { status, error: undefined }); this.publish();
    if (status === 'checking') void this.check(job); else this.pump();
  }
  move(key: string, offset: number) {
    const job = this.state.jobs.find(item => item.key === key);
    if (!job) return;
    const group = this.state.jobs.filter(item => item.target === job.target), index = group.indexOf(job);
    const other = group[index + offset];
    if (!other) return;
    const jobs = [...this.state.jobs], a = jobs.indexOf(job), b = jobs.indexOf(other);
    [jobs[a], jobs[b]] = [jobs[b], jobs[a]]; this.state = { ...this.state, jobs }; this.publish(job.target, job.categoryId);
  }
  cancelWhere(predicate: (job: ProductUploadJob) => boolean, commit = true) {
    const closed = this.closed; this.closed = true;
    for (const job of [...this.state.jobs]) if (predicate(job)) this.remove(job.key, commit);
    this.closed = closed; this.pump();
  }
  cancelAll() {
    const closed = this.closed; this.closed = true;
    this.pickerController?.abort(); this.pickerController = undefined;
    this.checks.clear();
    this.picker = undefined; this.state = { ...this.state, picking: undefined };
    this.cancelWhere(job => job.status !== 'ready'); this.closed = closed; this.publish();
  }
  private replace(key: string, patch: Partial<ProductUploadJob>) {
    this.state = { ...this.state, jobs: this.state.jobs.map(job => job.key === key ? { ...job, ...patch } : job) };
  }
  private async check(job: ProductUploadJob) {
    try {
      const result = await this.checks.prepare(job);
      if (this.closed || !this.state.jobs.some(item => item.key === job.key && item.status === 'checking')) return;
      if (result.duplicate) { this.remove(job.key); this.deps.duplicate?.(job); return; }
      this.replace(job.key, { asset: result.asset, status: 'queued', failureStage: undefined }); this.pump();
    } catch (error) {
      if (!this.closed && this.state.jobs.some(item => item.key === job.key && item.status === 'checking')) {
        this.replace(job.key, { status: 'failed', failureStage: 'checking', error: this.deps.errorMessage(error) }); this.publish();
      }
    }
  }
  private publish(target?: string, categoryId?: string) {
    this.state = { ...this.state, jobs: [...this.state.jobs] };
    if (target) this.deps.commit(target, categoryId, this.state.jobs.filter(job => job.target === target && job.status === 'ready'), this.managed.get(target) ?? new Set());
    for (const listener of this.listeners) listener();
  }
  private pump() {
    if (this.closed) return;
    for (const job of this.state.jobs) {
      if (this.active.size >= 2) break;
      if (job.status !== 'queued' || this.active.has(job.key)) continue;
      const controller = new AbortController(); this.active.set(job.key, controller);
      this.replace(job.key, { status: 'uploading' }); void this.run(job, controller);
    }
    this.publish();
  }
  private async run(job: ProductUploadJob, controller: AbortController) {
    try {
      const media = await this.deps.upload(job.asset, job.privateFile, controller.signal);
      if (this.closed || controller.signal.aborted || !this.state.jobs.some(item => item.key === job.key)) return;
      const managed = this.managed.get(job.target) ?? new Set<string>(); managed.add(media.id); this.managed.set(job.target, managed);
      this.replace(job.key, { status: 'ready', mediaId: media.id }); this.publish(job.target, job.categoryId);
    } catch (error) {
      if (!this.closed && !controller.signal.aborted) { this.replace(job.key, { status: 'failed', failureStage: 'uploading', error: this.deps.errorMessage(error) }); this.publish(); }
    } finally { this.active.delete(job.key); this.pump(); }
  }
}
