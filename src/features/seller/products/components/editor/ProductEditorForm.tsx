import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { FormProvider } from 'react-hook-form';
import { useAuthStore } from "@/features/auth/public";
import { ConfirmModal, PrimaryBtn } from '@/components/common';
import { useProductConfirmation } from '@/features/seller/products/hooks/use-product-confirmation';
import type { SellerProduct, SellerProductConfig } from '@/features/seller/products/schemas/seller-product.schema';
import { useProductForm } from '@/features/seller/products/hooks/use-product-form';
import { useProductImages } from '@/features/seller/products/hooks/use-product-images';
import { useProductUploads } from '@/features/seller/products/hooks/use-product-uploads';
import { useProductEditorActions } from '@/features/seller/products/hooks/use-product-editor-actions';
import { ProductEditorContext } from '@/features/seller/products/contexts/product-editor-context';
import { ProductBasicSection } from '@/features/seller/products/components/editor/ProductBasicSection';
import { ProductImages } from '@/features/seller/products/components/media/ProductImages';
import { ProductDynamicSection } from '@/features/seller/products/components/editor/ProductDynamicSection';
import { ProductVariantsSection } from '@/features/seller/products/components/variants/ProductVariantsSection';
import { ProductShippingSection } from '@/features/seller/products/components/editor/ProductShippingSection';
import { ProductPreview } from '@/features/seller/products/components/preview/ProductPreview';
import { useProductWizard } from '@/features/seller/products/hooks/use-product-wizard';
import { ProductWizardProgress } from '@/features/seller/products/components/editor/ProductWizardProgress';
import { ProductWizardFooter } from '@/features/seller/products/components/editor/ProductWizardFooter';
import { useProductValidationFeedback } from '@/features/seller/products/hooks/use-product-validation-feedback';
export function ProductEditorForm({ product, categoryId, config, active }: { product?: SellerProduct; categoryId?: string; config: SellerProductConfig; active: boolean }) {
  const { form, schemaQuery } = useProductForm(product, categoryId), ownerId = useAuthStore(s => s.session?.userId);
  const [preview, setPreview] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const uploads = useProductUploads(form, config, schemaQuery.data, product, ownerId), model = useProductImages(uploads);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null), positions = useRef<Record<string, number>>({});
  const wizard = useProductWizard(form, config, schemaQuery.data, product, uploads.pending);
  const { requestConfirm, confirmationProps } = useProductConfirmation();
  const actions = useProductEditorActions(form, config, schemaQuery.data, product, false, { requestConfirm, onIssues: wizard.showIssues, uploads: { blocked: uploads.blocked, isBlocked: () => uploads.queue.blocked, cancel: () => uploads.queue.cancelAll() } });
  const busy = actions.busy;
  const { openDetail } = actions;
  const disabled = !active || product?.moderationStatus === 'PENDING' || busy || actions.busy;
  const issues = useProductValidationFeedback(form, config, schemaQuery.data, product?.inventory, wizard.issues, actions.issues, uploads.pending);
  const registerPosition = useCallback((path: string, y: number) => { positions.current[path] = y; }, []);
  useEffect(() => { positions.current = {}; scroll.current?.scrollTo({ y: 0, animated: false }); }, [wizard.step]);
  const reloadProduct = () => requestConfirm({ title: 'Tải lại phiên bản đã lưu?', message: 'Nội dung chưa lưu sẽ được thay bằng dữ liệu trên máy chủ.', cancelLabel: 'Hủy', confirmLabel: 'Tải lại', onConfirm: async () => { const fresh = await actions.reloadProduct(); if (fresh) { model.initializeImages(fresh.workingRevision.mediaIds, fresh.media); setResetVersion(v => v + 1); } } });
  const viewSaved = () => requestConfirm({ title: 'Mở bản nháp đã lưu?', message: 'Các lượt tải còn lại sẽ bị hủy và thay đổi chưa lưu sẽ bị bỏ.', cancelLabel: 'Ở lại', confirmLabel: 'Mở bản đã lưu', onConfirm: () => { uploads.queue.cancelAll(); openDetail(actions.savedId!); } });
  return <FormProvider {...form}><ProductEditorContext.Provider value={{ config, schema: schemaQuery.data, product, disabled, resetVersion, issues, images: model.images, uploads, onError: actions.setError, registerPosition, requestConfirm }}>
    <KeyboardAvoidingView className="flex-1 bg-surface-soft" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ProductWizardProgress step={wizard.step} visited={wizard.visited} busy={busy || actions.busy} onSelect={wizard.goTo} />
      <ScrollView ref={scroll} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {!active ? <Text className="mb-3 font-vietnam text-body-md text-warning">Shop chưa hoạt động nên chưa thể lưu sản phẩm.</Text> : null}
        {product?.moderationStatus === 'PENDING' ? <Text className="mb-3 font-vietnam text-body-md text-muted">Sản phẩm đang chờ duyệt và bị khóa chỉnh sửa.</Text> : null}
        {schemaQuery.isPending ? <Text className="mb-3 font-vietnam text-body-md text-muted">Đang tải biểu mẫu…</Text> : null}
        {schemaQuery.isError ? <PrimaryBtn title="Thử tải lại biểu mẫu" onPress={() => void schemaQuery.refetch()} /> : null}
        {schemaQuery.data && (!schemaQuery.data.canCreateProduct || !(schemaQuery.data.hasInputFields ?? schemaQuery.data.fields.length > 0)) ? <Text className="mb-3 font-vietnam text-body-md text-warning">Danh mục chưa có cấu hình nhập liệu. Hãy đổi danh mục.</Text> : null}
        {actions.error && !wizard.issues.length && !actions.issues.length ? <Text accessibilityRole="alert" className="mb-3 font-vietnam text-body-md text-danger">{actions.error}</Text> : null}
        {actions.errorCode === 'SCHEMA_CHANGED' ? <PrimaryBtn title="Tải lại biểu mẫu" disabled={busy || actions.busy} onPress={() => void schemaQuery.refetch()} /> : null}
        {actions.errorCode === 'VERSION_CONFLICT' ? <PrimaryBtn title="Đối chiếu với bản đã lưu" disabled={busy || actions.busy || uploads.blocked} onPress={reloadProduct} /> : null}
        {actions.savedId ? <PrimaryBtn title="Xem bản nháp đã lưu" variant="secondary" disabled={busy || actions.busy} onPress={viewSaved} /> : null}
        {wizard.step === 0 ? <ProductBasicSection><ProductImages model={model} maxImages={config.maxImages} disabled={disabled} error={model.error} /></ProductBasicSection> : null}
        {wizard.step === 1 ? <ProductDynamicSection section="attributes" /> : null}
        {wizard.step === 2 ? <ProductVariantsSection /> : null}
        {wizard.step === 3 ? <ProductDynamicSection section="compliance" /> : null}
        {wizard.step === 4 ? <ProductShippingSection /> : null}
      </ScrollView>
      <ProductWizardFooter step={wizard.step} busy={busy} pendingAction={actions.pendingAction} uploadsBlocked={uploads.blocked} uploadCount={uploads.snapshot.jobs.filter(job => job.status !== 'ready').length} blocked={disabled || !schemaQuery.data || schemaQuery.isFetching}
        actions={{ onPrevious: wizard.previous, onNext: wizard.next, onSave: () => void actions.save(false), onSubmit: actions.confirmSubmit, onPreview: () => setPreview(true) }} />
    </KeyboardAvoidingView><ProductPreview visible={preview} onClose={() => setPreview(false)} /><ConfirmModal {...confirmationProps} />
  </ProductEditorContext.Provider></FormProvider>;
}
