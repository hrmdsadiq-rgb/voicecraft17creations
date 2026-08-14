import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Check, Copy, Loader2, Sparkles } from "lucide-react";
import type { PaymentRequest } from "@/hooks/useSubscription";

export const UPI_ID = "hrmdsadiqking-1@okhdfcbank";
export const MONTHLY_AMOUNT = 1500;
export const YEARLY_AMOUNT = 9999;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | undefined;
  pendingRequest: PaymentRequest | null;
  onSubmitted: () => void;
}

export default function UpgradeDialog({ open, onOpenChange, userId, pendingRequest, onSubmitted }: Props) {
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const amount = plan === "yearly" ? YEARLY_AMOUNT : MONTHLY_AMOUNT;
  const planLabel = plan === "yearly" ? "VoiceCraft Pro yearly" : "VoiceCraft Pro monthly";
  const payLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=VoiceCraft&am=${amount}&cu=INR&tn=${encodeURIComponent(planLabel)}`;

  const copyUpi = async () => {
    await navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSubmitting(true);
    const { error } = await supabase.from("payment_requests").insert({
      user_id: userId,
      amount,
      plan_duration: plan,
      upi_reference: reference.trim(),
      note: note.trim() || null,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: "Could not submit", description: error.message, variant: "destructive" });
      return;
    }
    setReference("");
    setNote("");
    toast({
      title: "Payment submitted",
      description: "We'll verify your UPI payment and unlock VoiceCraft Pro shortly.",
    });
    onSubmitted();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="w-5 h-5 text-primary" />
            Unlock VoiceCraft Pro
          </DialogTitle>
          <DialogDescription>
            You've used your 2 free generations. Choose a plan to get unlimited speech generation.
          </DialogDescription>
        </DialogHeader>

        {pendingRequest ? (
          <div className="rounded-xl bg-secondary/50 border border-border p-4 space-y-2">
            <p className="text-sm font-medium text-foreground">Payment under review</p>
            <p className="text-xs text-muted-foreground">
              Reference <span className="font-mono">{pendingRequest.upi_reference}</span> was submitted on{" "}
              {new Date(pendingRequest.created_at).toLocaleDateString()}. Your Pro access unlocks as soon as it's verified.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlan("monthly")}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  plan === "monthly"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary/50 hover:border-primary/30"
                }`}
              >
                <p className="text-sm font-semibold text-foreground">Monthly</p>
                <p className="text-lg font-bold text-primary">₹{MONTHLY_AMOUNT}</p>
                <p className="text-xs text-muted-foreground">per month</p>
              </button>
              <button
                type="button"
                onClick={() => setPlan("yearly")}
                className={`rounded-xl border p-3 text-left transition-colors relative ${
                  plan === "yearly"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary/50 hover:border-primary/30"
                }`}
              >
                <span className="absolute -top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                  Save 44%
                </span>
                <p className="text-sm font-semibold text-foreground">Yearly</p>
                <p className="text-lg font-bold text-primary">₹{YEARLY_AMOUNT}</p>
                <p className="text-xs text-muted-foreground">per year</p>
              </button>
            </div>

            <div className="rounded-xl bg-secondary/50 border border-border p-4 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Pay ₹{amount} to this UPI ID</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-sm text-foreground break-all">{UPI_ID}</span>
                  <Button size="icon" variant="ghost" onClick={copyUpi} className="h-7 w-7 shrink-0">
                    {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                  </Button>
                </div>
              </div>
              <Button asChild variant="outline" className="w-full border-primary/30">
                <a href={payLink}>Open UPI app to pay</a>
              </Button>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">UPI transaction reference</label>
                <Input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. 412345678901"
                  required
                  minLength={4}
                  className="bg-secondary/50 border-border"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Note (optional)</label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Anything we should know?"
                  className="bg-secondary/50 border-border resize-none min-h-[70px]"
                />
              </div>
              <Button
                type="submit"
                disabled={submitting || !reference.trim()}
                className="w-full h-11 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : `I've paid — submit for verification`}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
