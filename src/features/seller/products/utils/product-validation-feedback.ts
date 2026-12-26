import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';

function issueValue(draft: ProductDraft, path: string) {
  const [root, fieldId, ...rest] = path.split('.');
  let value: unknown = draft[root as keyof ProductDraft];
  if ((root === 'attributes' || root === 'compliance') && fieldId) {
    value = draft[root].find(field => field.fieldId === fieldId)?.value;
  } else {
    for (const key of [fieldId, ...rest].filter(Boolean)) {
      value = value != null && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;
    }
  }
  return JSON.stringify(root === 'skus' && fieldId ? [draft.skus[Number(fieldId)]?.id, value] : value);
}

export function snapshotProductIssues(issues: ProductIssue[], draft: ProductDraft) {
  return issues.map(issue => ({ issue, value: issueValue(draft, issue.fieldPath) }));
}

export function refreshProductIssues(snapshots: ReturnType<typeof snapshotProductIssues>, draft: ProductDraft, current: ProductIssue[]) {
  const reported = new Set<string>();
  return snapshots.flatMap(({ issue, value }) => {
    if (reported.has(issue.fieldPath)) return [];
    const invalid = current.find(error => error.fieldPath === issue.fieldPath);
    if (invalid) { reported.add(issue.fieldPath); return [invalid]; }
    if (value !== issueValue(draft, issue.fieldPath)) return [];
    reported.add(issue.fieldPath);
    return [issue];
  });
}
