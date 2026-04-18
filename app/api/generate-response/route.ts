import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const businessTypeLabels: Record<string, string> = {
  restaurant: "restoran",
  clinic: "klinik/sağlık merkezi",
  beauty: "güzellik salonu/kuaför",
};

export async function POST(req: NextRequest) {
  const { review, businessType } = await req.json();

  if (!review?.trim() || !businessType) {
    return new Response(JSON.stringify({ error: "Eksik parametre" }), {
      status: 400,
    });
  }

  const businessLabel = businessTypeLabels[businessType] ?? "işletme";

  const systemPrompt = `Sen bir ${businessLabel} için profesyonel bir müşteri ilişkileri uzmanısın.
Görevin, Google yorumlarına Türkçe, samimi ve profesyonel yanıtlar yazmak.

Yanıt yazarken şu kurallara uy:
- Her zaman kibarca ve saygılı bir dil kullan
- İşletme sahibi veya yönetici olarak yanıt ver, "Sayın [İsim]" gibi açılışlar yap
- Olumlu yorumlarda teşekkür et ve müşteriyi tekrar davet et
- Olumsuz yorumlarda empati kur, özür dile, çözüm öner ve sorunu özel kanalda çözmeyi teklif et
- Karma yorumlarda hem teşekkür et hem de olumsuz noktalara değin
- Yanıtı kısa tut (2-4 cümle), abartılı övgü veya söz verme yapma
- Kapanışta işletmenin türüne uygun bir davet veya veda cümlesi kullan
- Yanıt doğal ve insan gibi yazılmış olmalı, robotik göründüğünde güven azalır`;

  const userPrompt = `Aşağıdaki Google yorumuna ${businessLabel} adına profesyonel bir Türkçe yanıt yaz:

"${review}"

Sadece yanıt metnini yaz, başka açıklama ekleme.`;

  const stream = await client.messages.stream({
    model: "claude-opus-4-7",
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(event.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
