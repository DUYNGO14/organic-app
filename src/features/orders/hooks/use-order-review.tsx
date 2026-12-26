import { type AppSheetHandle } from "@/components/common/BottomSheet";
import { OrderReview } from "@/features/orders/utils/order-review-options";
import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import { useCallback,useRef,useState } from "react";
export function useOrderReview({
  order,
  onClose,
  onSubmit,
}: {
  order: CustomerOrder;
  onClose: () => void;
  onSubmit: (review: OrderReview) => void;
}) {
  const { t, localize } = useAppTranslation();
  const sheet = useRef<AppSheetHandle>(null);
  const pendingReviewRef = useRef<OrderReview | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const colors = useAppColors();
  const firstItem = order.items[0];
  const dismiss = useCallback(() => sheet.current?.dismiss(), []);
  const handleDismiss = useCallback(() => {
    const review = pendingReviewRef.current;
    pendingReviewRef.current = null;
    if(review) onSubmit(review);
    else onClose();
  }, [onClose, onSubmit]);
  return { order, onClose, onSubmit, t, localize, sheet, pendingReviewRef, rating, setRating, comment, setComment, photoUris, setPhotoUris, cameraOpen, setCameraOpen, colors, firstItem, dismiss, handleDismiss };
}
