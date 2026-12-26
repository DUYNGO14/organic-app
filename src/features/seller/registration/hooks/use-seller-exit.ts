import { useRef, useState } from "react";
import { router, usePreventRemove } from "expo-router";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import { sellerStepFields } from "@/features/seller/registration/utils/seller-step-fields";

export function useSellerExit({ getValues, busy, hasApplication, hasLocalFiles, completed }: {
  getValues: () => SellerRegistrationValues; busy: boolean;
  hasApplication: boolean; hasLocalFiles: boolean; completed: boolean;
}) {
  const saved = useRef({ ...getValues() });
  const [confirmExit, setConfirmExit] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const disablePrevention = usePreventRemove(!completed && !leaving, () => requestExit());

  function markSaved(step: number, values: SellerRegistrationValues) {
    if (step === 2) return;
    const fields = step === 3
      ? [...sellerStepFields(2, values.business), ...sellerStepFields(3, values.business)]
      : sellerStepFields(step, values.business);
    if (step === 4) fields.push("useOtherContact");
    const patch = Object.fromEntries(fields.map(key => [key, values[key]]));
    saved.current = { ...saved.current, ...patch };
  }
  function leave() {
    if (busy) return;
    setConfirmExit(false);
    setLeaving(true);
    disablePrevention();
    router.dismissTo(hasApplication ? "/seller-center" : "/(tabs)/profile");
  }
  function openDetail(applicationId: string) {
    setLeaving(true);
    disablePrevention();
    router.replace({ pathname: "/seller-application-detail", params: { applicationId } });
  }
  function requestExit() {
    if (busy || completed) return;
    const values = getValues();
    const fields = [1, 2, 3, 4].flatMap(step => sellerStepFields(step, values.business));
    fields.push("useOtherContact");
    const dirty = fields.some(key => JSON.stringify(values[key]) !== JSON.stringify(saved.current[key]));
    if (dirty || hasLocalFiles) setConfirmExit(true);
    else leave();
  }
  return { requestExit, leave, openDetail, confirmExit, closeExit: () => setConfirmExit(false), markSaved };
}
