import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Volume2, Download, Loader2, Play, Pause, RotateCcw, LogOut, Trash2, Clock } from "lucide-react";

const VOICES = [
  { id: "aurora", label: "Aurora", desc: "Warm & natural" },
  { id: "nova", label: "Nova", desc: "Friendly & clear" },
  { id: "ember", label: "Ember", desc: "Calm & smooth" },
  { id: "horizon", label: "Horizon", desc: "Deep & steady" },
  { id: "cascade", label: "Cascade", desc: "Bright & energetic" },
];

// Map custom names to browser voice indices
function getBrowserVoice(voiceId: string): SpeechSynthesisVoice | null {
  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const langVoices = voices.filter((v) => v.lang.startsWith("en"));
  const map: Record<string, number> = {
    aurora: 0,
    nova: 1,
    ember: 2,
    horizon: 3,
    cascade: 4,
  };
  const idx = map[voiceId] ?? 0;
  return langVoices[idx % langVoices.length] || voices[0];
}

interface HistoryItem {
  id: string;
  text: string;
  voice: string;
  speed: number;
  created_at: string;
}

export default function Index() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("aurora");
  const [speed, setSpeed] = useState([1.0]);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { toast } = useToast();
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  const fetchHistory = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("speech_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setHistory(data as HistoryItem[]);
  }, [user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const generateSpeech = async () => {
    if (!text.trim()) {
      toast({ title: "Please enter some text", variant: "destructive" });
      return;
    }

    setLoading(true);
    speechSynthesis.cancel();

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const selectedVoice = getBrowserVoice(voice);
      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.rate = speed[0];
      utterance.onstart = () => { setIsSpeaking(true); setLoading(false); };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => { setIsSpeaking(false); setLoading(false); };
      speechSynthesis.speak(utterance);

      // Save to history
      if (user) {
        await supabase.from("speech_history").insert({
          user_id: user.id,
          text: text.substring(0, 5000),
          voice,
          speed: speed[0],
        });
        fetchHistory();
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      setLoading(false);
    }
  };

  const stopSpeech = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const replayFromHistory = (item: HistoryItem) => {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.text);
    const selectedVoice = getBrowserVoice(item.voice);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = item.speed;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    speechSynthesis.speak(utterance);
  };

  const deleteHistoryItem = async (id: string) => {
    await supabase.from("speech_history").delete().eq("id", id);
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const charCount = text.length;

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10 space-y-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              VoiceCraft
            </h1>
            <p className="text-muted-foreground text-sm">
              Transform text into natural speech
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={signOut} title="Sign out">
            <LogOut className="w-5 h-5 text-muted-foreground" />
          </Button>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-card border border-border p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-foreground">Your Text</label>
              <span className={`text-xs font-mono ${charCount > 5000 ? "text-destructive" : "text-muted-foreground"}`}>
                {charCount.toLocaleString()}
              </span>
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="min-h-[140px] bg-secondary/50 border-border resize-none text-foreground placeholder:text-muted-foreground focus:ring-primary/50"
            />
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Voice</label>
              <Select value={voice} onValueChange={setVoice}>
                <SelectTrigger className="bg-secondary/50 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {VOICES.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <span className="font-medium">{v.label}</span>
                      <span className="text-muted-foreground ml-2 text-xs">— {v.desc}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-foreground">Speed</label>
                <span className="text-sm font-mono text-muted-foreground">{speed[0].toFixed(1)}x</span>
              </div>
              <Slider
                value={speed}
                onValueChange={setSpeed}
                min={0.5}
                max={2.0}
                step={0.1}
                className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
              />
            </div>
          </div>

          {/* Generate / Stop */}
          <div className="flex gap-3">
            <Button
              onClick={generateSpeech}
              disabled={loading || isSpeaking || !text.trim()}
              className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground glow-primary transition-all duration-300"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Generating...</>
              ) : (
                <><Volume2 className="w-5 h-5 mr-2" />Generate Speech</>
              )}
            </Button>
            {isSpeaking && (
              <Button variant="outline" onClick={stopSpeech} className="h-12 px-4 border-destructive/30 hover:bg-destructive/10">
                <Pause className="w-5 h-5 text-destructive" />
              </Button>
            )}
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Speech History
            </h2>
            <div className="space-y-2">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-card border border-border p-4 flex items-start gap-3 group hover:border-primary/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{item.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {VOICES.find((v) => v.id === item.voice)?.label ?? item.voice} · {item.speed}x ·{" "}
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => replayFromHistory(item)} className="h-8 w-8">
                      <Play className="w-4 h-4 text-primary" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteHistoryItem(item.id)} className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
