import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Volume2 } from "lucide-react";
import Seo from "@/components/Seo";


export default function Auth() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) navigate("/speech");
  }, [user, authLoading, navigate]);

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast({ title: "Sign in failed", description: result.error.message, variant: "destructive" });
        return;
      }
      if (result.redirected) return;
      navigate("/speech");
    } catch (error: any) {
      toast({ title: "Sign in failed", description: error?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Seo
        title="Sign in — VoiceCraft"
        description="Sign in with Google to use VoiceCraft text to speech, image translation and voice translation."
        path="/auth"
        noindex
      />
      <div className="fixed inset-0 pointer-events-none overflow-hidden">

        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <Volume2 className="w-4 h-4" />
            VoiceCraft
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Sign in to VoiceCraft
          </h1>
          <p className="text-muted-foreground">
            Continue with Google to generate speech and keep your history
          </p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 space-y-5">
          <Button
            onClick={signInWithGoogle}
            disabled={loading}
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground glow-primary"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Continue with Google"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            We only use your Google account to identify you.
          </p>
        </div>
      </div>
    </div>
  );
}
