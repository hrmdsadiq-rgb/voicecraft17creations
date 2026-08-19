import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription, FREE_GENERATION_LIMIT } from "@/hooks/useSubscription";
import UpgradeDialog, { MONTHLY_AMOUNT, YEARLY_AMOUNT } from "@/components/UpgradeDialog";
import Taskbar from "@/components/Taskbar";
import Seo from "@/components/Seo";

import { supabase } from "@/integrations/supabase/client";
import { Volume2, Loader2, Play, Pause, LogOut, Trash2, Clock, Languages, Sparkles } from "lucide-react";

// Supported languages with BCP-47 codes
const LANGUAGES = [
  { code: "en", label: "English", sample: "Hello, how are you today?" },
  { code: "hi", label: "हिन्दी (Hindi)", sample: "नमस्ते, आप कैसे हैं?" },
  { code: "ur", label: "اردو (Urdu)", sample: "آپ کیسے ہیں؟" },
  { code: "ta", label: "தமிழ் (Tamil)", sample: "வணக்கம், எப்படி இருக்கிறீர்கள்?" },
  { code: "bn", label: "বাংলা (Bengali)", sample: "আপনি কেমন আছেন?" },
  { code: "te", label: "తెలుగు (Telugu)", sample: "మీరు ఎలా ఉన్నారు?" },
  { code: "mr", label: "मराठी (Marathi)", sample: "तुम्ही कसे आहात?" },
  { code: "gu", label: "ગુજરાતી (Gujarati)", sample: "તમે કેમ છો?" },
  { code: "ar", label: "العربية (Arabic)", sample: "كيف حالك؟" },
  { code: "es", label: "Español (Spanish)", sample: "¿Cómo estás?" },
  { code: "fr", label: "Français (French)", sample: "Comment ça va?" },
  { code: "de", label: "Deutsch (German)", sample: "Wie geht es dir?" },
  { code: "ja", label: "日本語 (Japanese)", sample: "お元気ですか？" },
  { code: "zh", label: "中文 (Chinese)", sample: "你好吗？" },
];

interface VoiceOption {
  id: string; // voiceURI
  label: string;
  gender: "Male" | "Female" | "Neutral";
  natural: boolean;
  lang: string;
}

interface HistoryItem {
  id: string;
  text: string;
  voice: string;
  speed: number;
  created_at: string;
}

// Heuristic gender detection from voice name
function detectGender(name: string): "Male" | "Female" | "Neutral" {
  const n = name.toLowerCase();
  const female = ["female", "woman", "girl", "samantha", "victoria", "karen", "tessa", "fiona", "moira", "veena", "rishi", "lekha", "kanya", "aditi", "raveena", "swara", "google हिन्दी", "zira", "hazel", "susan", "linda", "amelie", "anna", "alice", "ava", "joanna", "salli", "kimberly", "kendra", "ivy", "ruth"];
  const male = ["male", "man", "boy", "alex", "daniel", "fred", "tom", "george", "david", "mark", "diego", "jorge", "hemant", "ravi", "aaron", "arthur", "bruce", "matthew", "justin", "joey", "kevin", "stephen"];
  if (female.some((k) => n.includes(k))) return "Female";
  if (male.some((k) => n.includes(k))) return "Male";
  return "Neutral";
}

function isNatural(name: string): boolean {
  const n = name.toLowerCase();
  return n.includes("neural") || n.includes("natural") || n.includes("premium") || n.includes("enhanced") || n.includes("google") || n.includes("microsoft");
}

export default function Index() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en");
  const [voice, setVoice] = useState<string>("");
  const [speed, setSpeed] = useState([1.0]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const {
    isSubscribed,
    remainingFree,
    canGenerate,
    pendingRequest,
    activeUntil,
    refresh: refreshSubscription,
  } = useSubscription(user?.id);


  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  // Load browser voices (async on most browsers)
  useEffect(() => {
    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) setAllVoices(v);
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Filter voices for selected language
  const voiceOptions: VoiceOption[] = useMemo(() => {
    const filtered = allVoices.filter((v) => v.lang.toLowerCase().startsWith(language.toLowerCase()));
    return filtered
      .map((v) => ({
        id: v.voiceURI,
        label: v.name,
        gender: detectGender(v.name),
        natural: isNatural(v.name),
        lang: v.lang,
      }))
      .sort((a, b) => Number(b.natural) - Number(a.natural));
  }, [allVoices, language]);

  // Auto-pick first voice when language changes
  useEffect(() => {
    if (voiceOptions.length && !voiceOptions.find((v) => v.id === voice)) {
      setVoice(voiceOptions[0].id);
    }
  }, [voiceOptions, voice]);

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

  const speak = (textToSpeak: string, voiceURI: string, rate: number, lang: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const v = allVoices.find((x) => x.voiceURI === voiceURI);
    if (v) {
      utterance.voice = v;
      utterance.lang = v.lang;
    } else {
      utterance.lang = lang;
    }
    utterance.rate = rate;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const generateSpeech = async () => {
    if (!text.trim()) {
      toast({ title: "Please enter some text", variant: "destructive" });
      return;
    }
    if (!voice) {
      toast({
        title: "No voice available",
        description: `Your browser/OS does not have a voice for ${LANGUAGES.find((l) => l.code === language)?.label}. Try installing a language pack or pick another language.`,
        variant: "destructive",
      });
      return;
    }
    if (!canGenerate) {
      setUpgradeOpen(true);
      return;
    }

    speak(text, voice, speed[0], language);

    if (user) {
      await supabase.from("speech_history").insert({
        user_id: user.id,
        text: text.substring(0, 5000),
        voice,
        speed: speed[0],
      });
      fetchHistory();
      refreshSubscription();
    }
  };


  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const replayFromHistory = (item: HistoryItem) => {
    speak(item.text, item.voice, item.speed, language);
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
  const currentLang = LANGUAGES.find((l) => l.code === language);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 pb-28">
      <Seo
        title="Text to Speech Tool — Hindi, Urdu, Tamil & 11 More | VoiceCraft"
        description="Type or paste text and hear it spoken in a natural voice in Hindi, Urdu, Tamil, Bengali, English, Arabic and more. Choose voice, speed and language."
        path="/speech"
      />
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
              Natural speech in 14+ languages
            </p>
          </div>
          <div className="flex items-center gap-1">
            {isSubscribed ? (
              <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
                Pro
              </span>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUpgradeOpen(true)}
                className="border-primary/30 text-primary hover:bg-primary/10"
              >
                <Sparkles className="w-4 h-4 mr-1" />
                Upgrade
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={signOut} title="Sign out">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Plan status */}
        <div className="rounded-xl bg-card border border-border px-4 py-3 flex items-center justify-between gap-3">
          {isSubscribed ? (
            <p className="text-sm text-muted-foreground">
              Unlimited generations · renews {activeUntil ? new Date(activeUntil).toLocaleDateString() : ""}
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {remainingFree > 0
                  ? `${remainingFree} of ${FREE_GENERATION_LIMIT} free generations left`
                    : pendingRequest
                      ? "Payment under review — Pro unlocks after verification"
                      : `Free limit reached · ₹${MONTHLY_AMOUNT}/month or ₹${YEARLY_AMOUNT}/year`}
              </p>
              <Button size="sm" onClick={() => setUpgradeOpen(true)} className="bg-primary text-primary-foreground shrink-0">
                Go Pro
              </Button>
            </>
          )}
        </div>


        {/* Main Card */}
        <div className="rounded-2xl bg-card border border-border p-6 space-y-6">
          {/* Language */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Languages className="w-4 h-4 text-primary" />
              Language
            </label>
            <Select value={language} onValueChange={(v) => { setLanguage(v); setVoice(""); }}>
              <SelectTrigger className="bg-secondary/50 border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border max-h-72">
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Text */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-foreground">Your Text</label>
              <button
                type="button"
                onClick={() => setText(currentLang?.sample ?? "")}
                className="text-xs text-primary hover:underline"
              >
                Try sample
              </button>
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={currentLang ? `Type in ${currentLang.label}...` : "Type your text..."}
              className="min-h-[140px] bg-secondary/50 border-border resize-none text-foreground placeholder:text-muted-foreground focus:ring-primary/50"
              dir={["ar", "ur"].includes(language) ? "rtl" : "ltr"}
            />
            <div className="flex justify-end">
              <span className={`text-xs font-mono ${charCount > 5000 ? "text-destructive" : "text-muted-foreground"}`}>
                {charCount.toLocaleString()} chars
              </span>
            </div>
          </div>

          {/* Voice + Speed */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Voice {voiceOptions.length > 0 && <span className="text-muted-foreground text-xs">({voiceOptions.length} available)</span>}
              </label>
              <Select value={voice} onValueChange={setVoice} disabled={voiceOptions.length === 0}>
                <SelectTrigger className="bg-secondary/50 border-border">
                  <SelectValue placeholder={voiceOptions.length === 0 ? "No voices for this language" : "Pick a voice"} />
                </SelectTrigger>
                <SelectContent className="bg-card border-border max-h-72">
                  {voiceOptions.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{v.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {v.gender}{v.natural ? " · Natural" : ""}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {voiceOptions.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No system voice found. Install a {currentLang?.label} language pack in your OS settings.
                </p>
              )}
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
              disabled={isSpeaking || !text.trim() || !voice}
              className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300"
            >
              <Volume2 className="w-5 h-5 mr-2" />
              {isSpeaking ? "Speaking..." : "Generate Speech"}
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
                      {item.speed}x · {new Date(item.created_at).toLocaleDateString()}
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

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        userId={user?.id}
        pendingRequest={pendingRequest}
        onSubmitted={refreshSubscription}
      />

      <Taskbar />

    </div>
  );
}
