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
export const PLAN_AMOUNT = 99;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | undefined;
  pendingRequest: PaymentRequest | null;
  onSubmitted: () => void;
}

export default function UpgradeDialog({ open, onOpenChange, userId, pendingRequest, onSubmitted }: Props) {
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const payLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=VoiceCraft&am=${PLAN_AMOUNT}&cu=INR&tn=${encodeURIComponent("VoiceCraft Pro monthly")}`;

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
      amount: PLAN_AMOUNT,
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
            You've used your 2 free generations. Get unlimited speech generation for ₹{PLAN_AMOUNT}/month.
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
            <div className="rounded-xl bg-secondary/50 border border-border p-4 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Pay ₹{PLAN_AMOUNT} to this UPI ID</p>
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
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "I've paid — submit for verification"}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
