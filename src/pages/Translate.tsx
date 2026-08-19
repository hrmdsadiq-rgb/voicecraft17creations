import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Taskbar from "@/components/Taskbar";
import Seo from "@/components/Seo";

import { Camera, Mic, Square, Loader2, Languages, RefreshCw, Volume2, Copy } from "lucide-react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "ur", label: "اردو (Urdu)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "ar", label: "العربية (Arabic)" },
  { code: "es", label: "Español (Spanish)" },
  { code: "fr", label: "Français (French)" },
  { code: "de", label: "Deutsch (German)" },
  { code: "ja", label: "日本語 (Japanese)" },
  { code: "zh", label: "中文 (Chinese)" },
];

function encodeWav(chunks: Float32Array[], sampleRate: number) {
  const length = chunks.reduce((n, c) => n + c.length, 0);
  const merged = new Float32Array(length);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  // downsample to 16kHz
  const targetRate = 16000;
  const ratio = sampleRate / targetRate;
  const outLength = Math.floor(length / ratio);
  const out = new Int16Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const s = Math.max(-1, Math.min(1, merged[Math.floor(i * ratio)] ?? 0));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const buffer = new ArrayBuffer(44 + out.length * 2);
  const view = new DataView(buffer);
  const writeStr = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + out.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, out.length * 2, true);
  new Int16Array(buffer, 44).set(out);
  return new Blob([buffer], { type: "audio/wav" });
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default function Translate() {
  const { mode: rawMode } = useParams();
  const mode: "image" | "audio" = rawMode === "audio" ? "audio" : "image";
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  const [targetLang, setTargetLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [sourceText, setSourceText] = useState("");
  const [translation, setTranslation] = useState("");

  // Image state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [snapshot, setSnapshot] = useState<string | null>(null);

  // Audio state
  const [recording, setRecording] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const pcmRef = useRef<Float32Array[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  // reset when switching sections
  useEffect(() => {
    setSourceText("");
    setTranslation("");
    setSnapshot(null);
    stopCamera();
  }, [mode]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      setSnapshot(null);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      toast({ title: "Camera access denied", description: "Allow camera permission to capture text.", variant: "destructive" });
    }
  };

  const capture = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setSnapshot(dataUrl);
    stopCamera();
    await runTranslate({ mode: "image", image: dataUrl });
  };

  const onFile = async (file: File) => {
    const dataUrl = await blobToDataUrl(file);
    setSnapshot(dataUrl);
    await runTranslate({ mode: "image", image: dataUrl });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const node = ctx.createScriptProcessor(4096, 1, 1);
      pcmRef.current = [];
      node.onaudioprocess = (e) => {
        pcmRef.current.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      source.connect(node);
      node.connect(ctx.destination);
      sourceNodeRef.current = source;
      processorRef.current = node;
      setSourceText("");
      setTranslation("");
      setRecording(true);
    } catch {
      toast({ title: "Microphone access denied", description: "Allow microphone permission to record.", variant: "destructive" });
    }
  };

  const stopRecording = async () => {
    setRecording(false);
    const ctx = audioCtxRef.current;
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    processorRef.current?.disconnect();
    sourceNodeRef.current?.disconnect();
    const blob = encodeWav(pcmRef.current, ctx?.sampleRate ?? 44100);
    await ctx?.close().catch(() => {});
    audioCtxRef.current = null;
    if (blob.size < 4096) {
      toast({ title: "That recording was too short", description: "Speak for a moment, then stop.", variant: "destructive" });
      return;
    }
    const dataUrl = await blobToDataUrl(blob);
    await runTranslate({ mode: "audio", audio: dataUrl });
  };

  const runTranslate = async (payload: Record<string, unknown>) => {
    setLoading(true);
    setSourceText("");
    setTranslation("");
    try {
      const { data, error } = await supabase.functions.invoke("translate", {
        body: { ...payload, targetLang },
      });
      if (error) throw error;
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      setSourceText((data as { sourceText: string }).sourceText);
      setTranslation((data as { translation: string }).translation);
    } catch (e) {
      const msg = (e as Error).message || "Translation failed";
      toast({
        title: "Could not translate",
        description: msg.includes("429")
          ? "Too many requests — please try again in a moment."
          : msg.includes("402")
            ? "AI credits exhausted. Add credits to continue."
            : msg,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const speakTranslation = () => {
    if (!translation) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(translation);
    u.lang = targetLang;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(targetLang));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const rtl = ["ar", "ur"].includes(targetLang);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 pb-28">
      <Seo
        title={
          mode === "image"
            ? "Translate Image — Camera Text Translation Tool | VoiceCraft"
            : "Translate Audio — Voice Recording Translation Tool | VoiceCraft"
        }
        description={
          mode === "image"
            ? "Capture a photo with your camera, extract the text inside it and translate it into Hindi, Urdu, Tamil, English, Arabic and more."
            : "Record your voice, get an accurate transcript and translate it into Hindi, Urdu, Tamil, English, Arabic and more."
        }
        path={`/translate/${mode}`}
      />

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10 space-y-6 py-8">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            {mode === "image" ? "Translate Image" : "Translate Audio"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {mode === "image"
              ? "Capture text with your camera and get an instant translation."
              : "Record your voice and get the meaning in any language."}
          </p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Languages className="w-4 h-4 text-primary" />
              Translate to
            </label>
            <Select value={targetLang} onValueChange={setTargetLang}>
              <SelectTrigger className="bg-secondary/50 border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border max-h-72">
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mode === "image" ? (
            <div className="space-y-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-secondary/50 border border-border flex items-center justify-center">
                {cameraOn ? (
                  <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
                ) : snapshot ? (
                  <img src={snapshot} alt="Captured text to translate" className="h-full w-full object-contain" />
                ) : (
                  <p className="text-sm text-muted-foreground px-6 text-center">
                    Start the camera and point it at any text
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                {!cameraOn ? (
                  <Button onClick={startCamera} disabled={loading} className="flex-1 h-12 bg-primary text-primary-foreground">
                    <Camera className="w-5 h-5 mr-2" />
                    {snapshot ? "Retake photo" : "Start camera"}
                  </Button>
                ) : (
                  <>
                    <Button onClick={capture} disabled={loading} className="flex-1 h-12 bg-primary text-primary-foreground">
                      <Camera className="w-5 h-5 mr-2" />
                      Capture & translate
                    </Button>
                    <Button variant="outline" onClick={stopCamera} className="h-12">
                      Cancel
                    </Button>
                  </>
                )}
                <label className="h-12 inline-flex items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-secondary/50 border border-border py-10 flex flex-col items-center gap-3">
                <div className={`rounded-full p-6 ${recording ? "bg-destructive/15 animate-pulse" : "bg-primary/10"}`}>
                  <Mic className={`w-8 h-8 ${recording ? "text-destructive" : "text-primary"}`} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {recording ? "Recording… speak now" : "Tap record, speak, then stop to translate"}
                </p>
              </div>
              {!recording ? (
                <Button onClick={startRecording} disabled={loading} className="w-full h-12 bg-primary text-primary-foreground">
                  <Mic className="w-5 h-5 mr-2" />
                  Start recording
                </Button>
              ) : (
                <Button onClick={stopRecording} variant="destructive" className="w-full h-12">
                  <Square className="w-5 h-5 mr-2" />
                  Stop & translate
                </Button>
              )}
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              Understanding and translating…
            </div>
          )}

          {sourceText && (
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Detected text</p>
                <p className="text-sm text-foreground whitespace-pre-wrap">{sourceText}</p>
              </div>
              <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <p className="text-xs uppercase tracking-wide text-primary">Translation</p>
                <p className="text-base text-foreground whitespace-pre-wrap" dir={rtl ? "rtl" : "ltr"}>
                  {translation}
                </p>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" onClick={speakTranslation}>
                    <Volume2 className="w-4 h-4 mr-1" /> Listen
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard.writeText(translation);
                      toast({ title: "Copied" });
                    }}
                  >
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      runTranslate(
                        mode === "image"
                          ? { mode: "text", text: sourceText }
                          : { mode: "text", text: sourceText },
                      )
                    }
                  >
                    <RefreshCw className="w-4 h-4 mr-1" /> Re-translate
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Taskbar />
    </div>
  );
}
