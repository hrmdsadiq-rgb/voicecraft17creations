const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY = "https://ai.gateway.lovable.dev/v1";

function langName(code: string) {
  const map: Record<string, string> = {
    en: "English", hi: "Hindi", ur: "Urdu", ta: "Tamil", bn: "Bengali",
    te: "Telugu", mr: "Marathi", gu: "Gujarati", ar: "Arabic", es: "Spanish",
    fr: "French", de: "German", ja: "Japanese", zh: "Chinese (Simplified)",
  };
  return map[code] ?? code;
}

async function translateText(key: string, text: string, target: string) {
  const res = await fetch(`${GATEWAY}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-3.6-flash",
      messages: [
        {
          role: "system",
          content:
            `You are a translator. Translate the user's text into ${langName(target)}. ` +
            `Understand meaning and context, keep tone natural and fluent. ` +
            `Reply with ONLY the translation, no notes, no transliteration, no quotes.`,
        },
        { role: "user", content: text },
      ],
    }),
  });
  if (!res.ok) throw new Response(await res.text(), { status: res.status });
  const json = await res.json();
  return (json.choices?.[0]?.message?.content ?? "").trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) {
    return new Response(JSON.stringify({ error: "AI is not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const mode: "image" | "audio" | "text" = body.mode;
    const target: string = body.targetLang ?? "en";

    let sourceText = "";

    if (mode === "image") {
      if (!body.image) throw new Error("No image provided");
      const res = await fetch(`${GATEWAY}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text:
                    "Read every piece of text visible in this image, in reading order. " +
                    "Reply with ONLY the extracted text exactly as written. " +
                    "If there is no readable text, reply with exactly: NO_TEXT",
                },
                { type: "image_url", image_url: { url: body.image } },
              ],
            },
          ],
        }),
      });
      if (!res.ok) {
        return new Response(await res.text(), {
          status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const json = await res.json();
      sourceText = (json.choices?.[0]?.message?.content ?? "").trim();
      if (!sourceText || sourceText === "NO_TEXT") {
        return new Response(JSON.stringify({ error: "No readable text found in the photo." }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else if (mode === "audio") {
      if (!body.audio) throw new Error("No audio provided");
      const base64 = String(body.audio).split(",").pop() ?? "";
      const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const form = new FormData();
      form.append("model", "openai/gpt-4o-transcribe");
      form.append("file", new Blob([bin], { type: "audio/wav" }), "recording.wav");
      const res = await fetch(`${GATEWAY}/audio/transcriptions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}` },
        body: form,
      });
      if (!res.ok) {
        return new Response(await res.text(), {
          status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const json = await res.json();
      sourceText = (json.text ?? "").trim();
      if (!sourceText) {
        return new Response(JSON.stringify({ error: "Nothing was heard in that recording." }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      sourceText = String(body.text ?? "").trim();
      if (!sourceText) throw new Error("No text provided");
    }

    const translation = await translateText(key, sourceText, target);

    return new Response(JSON.stringify({ sourceText, translation }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    if (e instanceof Response) {
      return new Response(await e.text(), {
        status: e.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
