import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Seo, { SITE_URL } from "@/components/Seo";
import { Volume2, Camera, Mic, Languages, Check, ArrowRight } from "lucide-react";

const LANGUAGES = [
  "English",
  "हिन्दी Hindi",
  "اردو Urdu",
  "தமிழ் Tamil",
  "বাংলা Bengali",
  "తెలుగు Telugu",
  "मराठी Marathi",
  "ગુજરાતી Gujarati",
  "العربية Arabic",
  "Español Spanish",
  "Français French",
  "Deutsch German",
  "日本語 Japanese",
  "中文 Chinese",
];

const FEATURES = [
  {
    icon: Volume2,
    title: "Text to speech",
    to: "/speech",
    body:
      "Paste any text and hear it read aloud in a natural human-sounding voice. Pick male, female or neutral voices, tune the speaking speed, and replay anything from your history.",
    linkLabel: "Open the text to speech tool",
  },
  {
    icon: Camera,
    title: "Image translation",
    to: "/image-translation",
    body:
      "Point your camera at a sign, menu, form or textbook page. VoiceCraft reads the text inside the photo and translates it into the language you choose, then reads the translation out loud.",
    linkLabel: "Translate text in a photo",
  },
  {
    icon: Mic,
    title: "Voice translation",
    to: "/voice-translation",
    body:
      "Record yourself speaking, stop when you are done, and get an accurate transcript plus a translation in your target language — useful for travel, study and quick multilingual notes.",
    linkLabel: "Translate your voice",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-soft">
      <Seo
        title="Text to Speech, Image Translation & Voice Translation — VoiceCraft"
        description="Free online text to speech in 14+ languages including Hindi, Urdu and Tamil. Also translate text from camera photos and translate your recorded voice, right in your browser."
        path="/"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "VoiceCraft",
            url: SITE_URL,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any (web browser)",
            description:
              "Text to speech in 14+ languages plus image translation and voice translation in the browser.",
            featureList: ["Text to speech", "Image translation", "Voice translation"],
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "INR",
              description: "2 free speech generations, then VoiceCraft Pro",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "VoiceCraft",
            url: SITE_URL,
          },
        ]}
      />

      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <span className="flex items-center gap-2 text-lg font-bold">
          <Volume2 className="h-5 w-5 text-primary" />
          VoiceCraft
        </span>
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/image-translation" className="hidden px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            Image translation
          </Link>
          <Link to="/voice-translation" className="hidden px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            Voice translation
          </Link>
          <Button asChild size="sm">
            <Link to="/speech">Open app</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20">
        <section className="py-10 sm:py-16">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Languages className="h-3.5 w-3.5 text-primary" /> 14+ languages, browser based
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Text to speech, image translation and voice translation in one place
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            VoiceCraft turns written text into natural speech in Hindi, Urdu, Tamil, Bengali, Arabic,
            English and more. It also reads and translates the text inside a photo you take, and
            transcribes and translates audio you record. Everything runs in your browser — nothing to
            install.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/speech">
                Try text to speech free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/image-translation">Translate a photo</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, to, linkLabel }) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <Icon className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              <Link to={to} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                {linkLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Supported languages</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Speech output uses the voices installed on your device, so quality varies by system. If a
            language has no voice yet, install its language pack in your operating system settings and
            it appears in the voice list automatically.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {LANGUAGES.map((l) => (
              <li key={l} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">
                {l}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 rounded-2xl border border-border bg-card p-7">
          <h2 className="text-2xl font-bold">How VoiceCraft works</h2>
          <ol className="mt-4 space-y-3 text-muted-foreground">
            <li className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              Choose a language and a voice, then paste or type the text you want spoken.
            </li>
            <li className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              Press play to hear it, adjust speed, and reuse anything saved in your history.
            </li>
            <li className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              For translation, capture a photo or record your voice — VoiceCraft extracts the text,
              translates it, and can read the result aloud.
            </li>
          </ol>
          <p className="mt-5 text-sm text-muted-foreground">
            Sign in with Google to start. The first two speech generations are free; VoiceCraft Pro is
            ₹1500 per month or ₹9999 per year.
          </p>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <nav className="mb-3 flex flex-wrap justify-center gap-4">
          <Link to="/speech" className="hover:text-foreground">Text to speech</Link>
          <Link to="/image-translation" className="hover:text-foreground">Image translation</Link>
          <Link to="/voice-translation" className="hover:text-foreground">Voice translation</Link>
        </nav>
        VoiceCraft — speech and translation in your browser.
      </footer>
    </div>
  );
}
