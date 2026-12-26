import { Copy, Trash2 } from 'lucide-react-native';
import { ProductActionButton } from '@/features/seller/products/components/shared/ProductActionButton';
import { router, useLocalSearchParams } from "expo-router";
import { SellerProductActionBar } from "@/features/seller/products/components/detail/SellerProductActionBar";
import { useState } from "react";
import { SellerProductDetailContent } from "@/features/seller/products/components/detail/SellerProductDetailContent";
import { ProductGallery } from "@/features/seller/products/components/media/ProductGallery";
import { resolveMediaUrl } from "@/features/media";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ConfirmModal, Input, PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { useDeleteSellerProduct, useDuplicateSellerProduct, usePauseSellerProduct, useResumeSellerProduct, useSellerProduct } from "@/features/seller/products/hooks/use-seller-products";
import { useProductInventory } from '@/features/seller/products/hooks/use-product-inventory';
import type { SellerProduct } from "@/features/seller/products/schemas/seller-product.schema";
import { skuDisplayName } from '@/features/seller/products/utils/product-sku-display';


export default function SellerProductDetailScreen() {
  const params = useLocalSearchParams<{ productId?: string }>();
  const id = Array.isArray(params.productId) ? params.productId[0] : params.productId;
  const query = useSellerProduct(id);
  const inventoryMutation = useProductInventory();
  const status = useSellerStatus();
  const product = query.data;
  const activeSeller = status.data?.seller?.status === "ACTIVE";
  const pause = usePauseSellerProduct();
  const resume = useResumeSellerProduct();
  const duplicate = useDuplicateSellerProduct();
  const remove = useDeleteSellerProduct();
  const [inventoryDraft, setInventoryDraft] = useState<{ version?: number; values: Record<string, string> }>({ values: {} });
  const inventory: Record<string, string> = inventoryDraft.version === product?.version ? inventoryDraft.values : Object.fromEntries((product?.workingRevision.skus ?? []).map(sku => [sku.id, String(product?.inventory.find(row => row.skuId === sku.id)?.onHand ?? sku.initialStock ?? 0)]));
  const setInventory = (update: (current: Record<string, string>) => Record<string, string>) => setInventoryDraft({ version: product?.version, values: update(inventory) });
  const [error, setError] = useState("");
  const [imageId, setImageId] = useState<string>();
  const [confirm, setConfirm] = useState<"submit" | "pause" | "resume" | "duplicate" | "delete" | null>(null);
  const busy = pause.isPending || resume.isPending || duplicate.isPending || remove.isPending;

  async function runAction() {
    if (!product || !confirm || busy) return;
    setError("");
    try {
      if (confirm === "pause") await pause.mutateAsync({ id: product.id, version: product.version });
      if (confirm === "resume") await resume.mutateAsync({ id: product.id, version: product.version });
      if (confirm === "duplicate") {
        const copy = await duplicate.mutateAsync({ id: product.id }) as SellerProduct;
        router.replace({ pathname: "/seller-product-edit", params: { productId: copy.id, categoryId: copy.workingRevision.categoryId } });
      }
      if (confirm === "delete") {
        await remove.mutateAsync({ id: product.id, version: product.version });
        router.replace("/seller-products");
      }
      setConfirm(null);
      if (confirm !== "delete" && confirm !== "duplicate") await query.refetch();
    } catch (actionError) {
      setError(getSellerErrorMessage(actionError, "Không thể thực hiện thao tác. Vui lòng tải lại sản phẩm."));
      void query.refetch();
    }
  }

  async function saveInventory() {
    if (!product) return;
    setError("");
    try {
      const items = product.workingRevision.skus.map((sku) => ({ skuId: sku.id, onHand: Number(inventory[sku.id] ?? 0), expectedVersion: product.inventory.find((item) => item.skuId === sku.id)?.version ?? 0 }));
      await inventoryMutation.mutateAsync({ id: product.id, version: product.version, items });
      await query.refetch();
    } catch (inventoryError) { setError(getSellerErrorMessage(inventoryError, "Không thể cập nhật tồn kho. Vui lòng tải lại.")); }
  }

  if (query.isPending) return <SafeAreaView className="flex-1 bg-canvas">
    <StackHeader title="Chi tiết sản phẩm" />
    <View className="flex-1 items-center justify-center">
      <Text className="font-vietnam text-body-md text-muted">Đang tải sản phẩm…</Text>
    </View>
  </SafeAreaView>;
  if (query.isError || !product) return <SafeAreaView className="flex-1 bg-canvas">
    <StackHeader title="Chi tiết sản phẩm" />
    <View className="flex-1 items-center justify-center gap-3 p-6">
      <Text accessibilityRole="alert" className="text-center font-vietnam text-body-md text-danger">{getSellerErrorMessage(query.error, "Không thể tải sản phẩm.")}</Text>
      <PrimaryBtn title="Thử lại" onPress={() => void query.refetch()} />
    </View>
  </SafeAreaView>;

  const canInventory = activeSeller && product.moderationStatus === "APPROVED" && product.workingRevision.skus.length > 0;
  const canDelete = activeSeller && product.moderationStatus === "DRAFT" && !product.publishedRevision;

  return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title="Chi tiết sản phẩm" />
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />}>
      <ProductGallery images={product.workingRevision.mediaIds.map(id => ({ id, uri: resolveMediaUrl(product.media.find(item => item.id === id)?.path) }))} selectedId={imageId} onSelect={setImageId} />
      <View className="-mt-8 overflow-hidden rounded-t-[32px] bg-surface pt-2">
        <SellerProductDetailContent product={product} />
        <View className="px-4">
          {product.saleStatus === "SUSPENDED" && product.suspensionReason ? <View className="mb-4 rounded-xl bg-danger-container p-4">
            <Text className="font-vietnam text-label-md text-danger">Sản phẩm bị đình chỉ</Text>
            <Text className="mt-1 font-vietnam text-body-md text-ink">{product.suspensionReason}</Text>
          </View> : null}
          {product.review?.reason || product.review?.fieldErrors?.length ? <View className="mb-4 rounded-xl bg-danger-container p-4">
            <Text className="font-vietnam text-label-md text-danger">Lý do cần chỉnh sửa</Text>{product.review.reason ? <Text className="mt-1 font-vietnam text-body-md text-ink">{product.review.reason}</Text> : null}{(product.review.fieldErrors ?? product.review.issues ?? []).map((issue, index) => <Text key={`${issue.fieldPath}-${index}`} className="mt-2 font-vietnam text-body-sm text-ink">• {issue.message}</Text>)}</View> : null}
          {canInventory ? <View className="mb-4 gap-3 rounded-2xl border border-card-border bg-surface p-4">
            <Text className="font-vietnam text-title-md text-ink">Tồn kho</Text>{product.workingRevision.skus.map((sku) => <View key={sku.id} className="flex-row items-center gap-3">
              <View className="flex-1">
                <Text className="font-vietnam text-body-md text-ink">{skuDisplayName(product.workingRevision.variantAxes, sku)}</Text>
                <Text className="font-vietnam text-body-sm text-muted">Đã giữ: {product.inventory.find((item) => item.skuId === sku.id)?.reserved ?? 0}{sku.sellerSku ? ` · ${sku.sellerSku}` : ''}</Text>
              </View>
              <View className="w-28">
                <Input label="Tồn" keyboardType="number-pad" value={inventory[sku.id] ?? "0"} onChangeText={(value) => setInventory((current) => ({ ...current, [sku.id]: value }))} />
              </View>
            </View>)}<PrimaryBtn fullWidth variant="secondary" title="Lưu tồn kho" onPress={() => void saveInventory()} />
          </View> : null}
          {error ? <Text accessibilityRole="alert" className="mb-3 font-vietnam text-body-md text-danger">{error}</Text> : null}
          {!activeSeller ? <View className="mb-3 rounded-xl bg-warning-container p-4">
            <Text className="font-vietnam text-body-md text-warning">Shop chưa hoạt động. Các thao tác sản phẩm đang bị khóa.</Text>
          </View> : null}
          {activeSeller ? <SellerProductManageActions canDelete={canDelete} busy={busy} onAction={setConfirm} /> : null}

        </View>
      </View>
    </ScrollView>
    <SellerProductActionBar product={product} active={activeSeller} busy={busy} onSale={setConfirm} />
    <ConfirmModal visible={Boolean(confirm)} title={confirm === "delete" ? "Xóa bản nháp?" : confirm === "pause" ? "Tạm ngưng bán?" : confirm === "resume" ? "Mở bán lại?" : confirm === "duplicate" ? "Nhân bản sản phẩm?" : "Xác nhận"} message={confirm === "delete" ? "Bản nháp sẽ bị xóa khỏi danh sách sản phẩm." : confirm === "pause" ? "Sản phẩm sẽ tạm thời không hiển thị để khách mua." : confirm === "resume" ? "Sản phẩm sẽ được mở bán nếu còn đủ điều kiện." : "Tạo một bản nháp mới từ thông tin sản phẩm hiện tại."} confirmLabel="Xác nhận" cancelLabel="Để sau" onClose={() => setConfirm(null)} onConfirm={runAction} />
  </SafeAreaView>;
}

function SellerProductManageActions({ canDelete, busy, onAction }: { canDelete: boolean; busy: boolean; onAction: (action: 'duplicate' | 'delete') => void }) {
  return <View className="mb-4 gap-1 border-t border-border pt-4">
    <Text className="px-2 font-vietnam text-label-sm text-muted">QUẢN LÝ SẢN PHẨM</Text>
    <View className="flex-row items-center gap-2">
      <View className="min-w-0 flex-1">
        <ProductActionButton label="Nhân bản" icon={Copy} compact tone="quiet" disabled={busy} onPress={() => onAction('duplicate')} />
      </View>
      {canDelete ? <>
        <View className="h-4 w-px bg-border" />
        <View className="min-w-0 flex-1">
          <ProductActionButton label="Xóa bản nháp" icon={Trash2} compact tone="danger" disabled={busy} onPress={() => onAction('delete')} />
        </View>
      </> : null}
    </View>
  </View>;
}
