import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const FREE_GENERATION_LIMIT = 2;

export interface PaymentRequest {
  id: string;
  status: string;
  upi_reference: string;
  created_at: string;
}

export function useSubscription(userId: string | undefined) {
  const [activeUntil, setActiveUntil] = useState<string | null>(null);
  const [usedCount, setUsedCount] = useState(0);
  const [pendingRequest, setPendingRequest] = useState<PaymentRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const [sub, usage, requests] = await Promise.all([
      supabase.from("subscriptions").select("active_until").eq("user_id", userId).maybeSingle(),
      supabase.from("speech_history").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase
        .from("payment_requests")
        .select("id, status, upi_reference, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1),
    ]);

    setActiveUntil(sub.data?.active_until ?? null);
    setUsedCount(usage.count ?? 0);
    const latest = requests.data?.[0] as PaymentRequest | undefined;
    setPendingRequest(latest && latest.status === "pending" ? latest : null);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isSubscribed = !!activeUntil && new Date(activeUntil) > new Date();
  const remainingFree = Math.max(0, FREE_GENERATION_LIMIT - usedCount);
  const canGenerate = isSubscribed || remainingFree > 0;

  return {
    activeUntil,
    isSubscribed,
    usedCount,
    remainingFree,
    canGenerate,
    pendingRequest,
    loading,
    refresh,
    setUsedCount,
  };
}
