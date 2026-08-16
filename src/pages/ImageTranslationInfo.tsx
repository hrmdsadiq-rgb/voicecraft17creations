import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Seo, { SITE_URL } from "@/components/Seo";
import { Camera, ArrowRight, ArrowLeft } from "lucide-react";

export default function ImageTranslationInfo() {
  return (
    <div className="min-h-screen bg-gradient-soft">
      <Seo
        title="Image Translation — Translate Text in a Photo | VoiceCraft"
        description="Free image translation: take a photo of a sign, menu or document and VoiceCraft reads the text and translates it into Hindi, Urdu, Tamil, English, Arabic and 10 more languages."
        path="/image-translation"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "VoiceCraft Image Translation",
          url: `${SITE_URL}/image-translation`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any (web browser)",
          description:
            "Camera image translation that extracts text from a photo and translates it into 14+ languages.",
        }}
      />

      <main className="mx-auto max-w-3xl px-5 py-12">
        <Link to="/" className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> VoiceCraft
        </Link>

        <Camera className="h-8 w-8 text-primary" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Image translation: read and translate the text in any photo
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Point your phone camera at a street sign, restaurant menu, prescription label, government
          form or a page from a textbook. VoiceCraft extracts the words from the image and translates
          them into the language you pick — then reads the translation out loud so you can also hear
          how it sounds.
        </p>

        <Button asChild size="lg" className="mt-7">
          <Link to="/translate/image">
            Start image translation <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>

        <h2 className="mt-12 text-2xl font-bold">How to translate text from an image</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted-foreground">
          <li>Open the image translation tool and allow camera access, or upload a photo you already have.</li>
          <li>Capture the text so it fills the frame and stays in focus — small or blurry text is harder to read.</li>
          <li>Choose the language you want the result in, such as Hindi, Urdu, Tamil or English.</li>
          <li>Read the extracted text and its translation side by side, copy it, or press Listen to hear it.</li>
        </ol>

        <h2 className="mt-12 text-2xl font-bold">Where people use it</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
          <li>Travelling: menus, ticket machines, station boards and shop signs.</li>
          <li>Paperwork: forms, notices and letters written in a language you do not read.</li>
          <li>Study: textbook passages, handouts and slides.</li>
          <li>Shopping: ingredient lists, dosage instructions and packaging labels.</li>
        </ul>

        <h2 className="mt-12 text-2xl font-bold">Good to know</h2>
        <p className="mt-3 text-muted-foreground">
          Photos are sent for text extraction and translation when you press capture, and results appear
          in the app — not stored as a public gallery. Handwriting and stylised fonts are less reliable
          than printed text. Right-to-left languages such as Urdu and Arabic are displayed in the correct
          direction.
        </p>

        <p className="mt-10 text-sm text-muted-foreground">
          Also available: <Link to="/speech" className="text-primary">text to speech</Link> and{" "}
          <Link to="/voice-translation" className="text-primary">voice translation</Link>.
        </p>
      </main>
    </div>
  );
}
