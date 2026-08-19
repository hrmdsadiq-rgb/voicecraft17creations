import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Seo, { SITE_URL } from "@/components/Seo";
import { Mic, ArrowRight, ArrowLeft } from "lucide-react";

export default function VoiceTranslationInfo() {
  return (
    <div className="min-h-screen bg-gradient-soft">
      <Seo
        title="Voice Translation — Translate Your Recorded Speech | VoiceCraft"
        description="Free voice translation: record yourself speaking, get an accurate transcript, then translate it into Hindi, Urdu, Tamil, English, Arabic and 10 more languages and hear it read aloud."
        path="/voice-translation"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "VoiceCraft Voice Translation",
          url: `${SITE_URL}/voice-translation`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any (web browser)",
          description:
            "Voice translation that transcribes recorded speech and translates it into 14+ languages.",
        }}
      />

      <main className="mx-auto max-w-3xl px-5 py-12">
        <Link to="/" className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> VoiceCraft
        </Link>

        <Mic className="h-8 w-8 text-primary" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Voice translation: speak, and get the translation back
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Record a sentence, a question or a short note in your own voice. VoiceCraft transcribes what
          you said, translates it into the language you choose, and can read the translation out loud so
          the other person hears it clearly.
        </p>

        <Button asChild size="lg" className="mt-7">
          <Link to="/translate/audio">
            Start voice translation <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>

        <h2 className="mt-12 text-2xl font-bold">How to translate your voice</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted-foreground">
          <li>Open the voice translation tool and allow microphone access.</li>
          <li>Press record and speak normally — a quiet room gives the most accurate transcript.</li>
          <li>Press stop; the recording is transcribed once it finishes.</li>
          <li>Pick your target language, read the translation, copy it or press Listen to play it.</li>
        </ol>

        <h2 className="mt-12 text-2xl font-bold">Where people use it</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
          <li>Travel: asking for directions, ordering food, talking to a driver or shopkeeper.</li>
          <li>Work: quick multilingual notes, messages to colleagues or customers.</li>
          <li>Study: practising pronunciation and checking how a sentence translates.</li>
          <li>Family: talking with relatives who speak a different language.</li>
        </ul>

        <h2 className="mt-12 text-2xl font-bold">Languages supported</h2>
        <p className="mt-3 text-muted-foreground">
          English, हिन्दी Hindi, اردو Urdu, தமிழ் Tamil, বাংলা Bengali, తెలుగు Telugu, मराठी Marathi,
          ગુજરાતી Gujarati, العربية Arabic, Spanish, French, German, Japanese and Chinese. Right-to-left
          languages such as Urdu and Arabic display in the correct direction.
        </p>

        <p className="mt-10 text-sm text-muted-foreground">
          Also available: <Link to="/speech" className="text-primary">text to speech</Link> and{" "}
          <Link to="/image-translation" className="text-primary">image translation</Link>.
        </p>
      </main>
    </div>
  );
}
