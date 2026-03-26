import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Volume2, Download, Loader2, Play, Pause, RotateCcw, Mic } from "lucide-react";

const VOICES = [
  { id: "alloy", label: "Alloy", desc: "Neutral & balanced" },
  { id: "ash", label: "Ash", desc: "Warm & conversational" },
  { id: "ballad", label: "Ballad", desc: "Soft & expressive" },
  { id: "coral", label: "Coral", desc: "Clear & bright" },
  { id: "echo", label: "Echo", desc: "Smooth & resonant" },
  { id: "fable", label: "Fable", desc: "Expressive British" },
  { id: "nova", label: "Nova", desc: "Friendly & warm" },
  { id: "onyx", label: "Onyx", desc: "Deep & authoritative" },
  { id: "sage", label: "Sage", desc: "Calm & wise" },
  { id: "shimmer", label: "Shimmer", desc: "Bright & energetic" },
];

const MODELS = [
  { id: "tts-1", label: "TTS-1", desc: "Fast, optimized for speed" },
  { id: "tts-1-hd", label: "TTS-1 HD", desc: "High quality audio" },
];

const TTS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/text-to-speech`;

export default function Index() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("alloy");
  const [model, setModel] = useState("tts-1");
  const [speed, setSpeed] = useState([1.0]);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const generateSpeech = async () => {
    if (!text.trim()) {
      toast({ title: "Please enter some text", variant: "destructive" });
      return;
    }

    setLoading(true);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const res = await fetch(TTS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ text, voice, model, speed: speed[0] }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Failed to generate speech" }));
        throw new Error(err.error || "Failed to generate speech");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      audio.play();
      setIsPlaying(true);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const restart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play();
    setIsPlaying(true);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = "speech.mp3";
    a.click();
  };

  const charCount = text.length;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <Mic className="w-4 h-4" />
            Powered by OpenAI
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
            Text to Speech
          </h1>
          <p className="text-muted-foreground text-lg">
            Transform your text into natural-sounding speech
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-card border border-border p-6 space-y-6">
          {/* Text Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-foreground">Your Text</label>
              <span className={`text-xs font-mono ${charCount > 4096 ? "text-destructive" : "text-muted-foreground"}`}>
                {charCount} / 4,096
              </span>
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="min-h-[160px] bg-secondary/50 border-border resize-none text-foreground placeholder:text-muted-foreground focus:ring-primary/50 font-[inherit]"
            />
          </div>

          {/* Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Voice Select */}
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

            {/* Model Select */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Model</label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="bg-secondary/50 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {MODELS.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <span className="font-medium">{m.label}</span>
                      <span className="text-muted-foreground ml-2 text-xs">— {m.desc}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Speed Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-foreground">Speed</label>
              <span className="text-sm font-mono text-muted-foreground">{speed[0].toFixed(1)}x</span>
            </div>
            <Slider
              value={speed}
              onValueChange={setSpeed}
              min={0.25}
              max={4.0}
              step={0.05}
              className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.25x</span>
              <span>4.0x</span>
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={generateSpeech}
            disabled={loading || !text.trim() || charCount > 4096}
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground glow-primary transition-all duration-300 hover:glow-primary-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 mr-2" />
                Generate Speech
              </>
            )}
          </Button>
        </div>

        {/* Audio Player */}
        {audioUrl && (
          <div className="rounded-2xl bg-card border border-primary/20 p-6 space-y-4 glow-primary animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-primary" />
                Generated Audio
              </h3>
              <span className="text-xs text-muted-foreground font-mono">MP3</span>
            </div>

            <div className="flex items-center gap-3">
              <Button
                size="icon"
                variant="outline"
                onClick={togglePlayback}
                className="h-12 w-12 rounded-full border-primary/30 hover:bg-primary/10 hover:border-primary/50"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-primary" />
                ) : (
                  <Play className="w-5 h-5 text-primary ml-0.5" />
                )}
              </Button>

              <Button
                size="icon"
                variant="ghost"
                onClick={restart}
                className="h-10 w-10 rounded-full hover:bg-secondary"
              >
                <RotateCcw className="w-4 h-4 text-muted-foreground" />
              </Button>

              <div className="flex-1" />

              <Button
                variant="outline"
                onClick={downloadAudio}
                className="border-border hover:bg-secondary gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>

            {/* Native audio element as fallback */}
            <audio src={audioUrl} controls className="w-full h-10 mt-2 opacity-60" />
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Uses OpenAI's TTS API · Max 4,096 characters per request
        </p>
      </div>
    </div>
  );
}
