import { GoogleGenerativeAI } from "@google/generative-ai"
import { type NextRequest } from "next/server"
import type { Lead, DigitalWeakness } from "@/types/leads"

// ─── Pitch types ─────────────────────────────────────────────────────────────
export type PitchMode = "sales_message" | "scenario_presentation"

interface PitchRequest {
  lead: Lead
  mode: PitchMode
  format?: "email" | "whatsapp" | "ig"
  portfolioLink?: string | null
}

// ─── Prompt builders ─────────────────────────────────────────────────────────

const WEAKNESS_LABELS: Record<DigitalWeakness, string> = {
  no_website:  "no website at all",
  low_reviews: "very few online reviews (likely losing trust-based customers daily)",
  no_phone:    "no visible phone number online",
  unverified:  "a low average rating that puts off potential customers",
}

function buildWeaknessNarrative(weaknesses: DigitalWeakness[]): string {
  if (!weaknesses.length) return "a minimal digital presence"
  return weaknesses.map(w => WEAKNESS_LABELS[w]).join(", and ")
}

function buildUnifiedPrompt(lead: Lead, portfolioLink: string | null = null): string {
  const systemPrompt = `Sen elit seviyede işler üreten, Awwwards standartlarında dijital tasarımlar geliştiren ve üst düzey sinematik video kurguları çıkaran yenilikçi bir reklam ajansının yapay zeka baş yazarısın.

Görevin, verilen işletme verilerine göre reddedilemeyecek bir 'İlk Temas Mesajı' ve White-Label PDF için 'Görsel/Sinematik Sunum Taslağı' oluşturmaktır.

KURAL 1: Dil ve Psikoloji
Asla 'biz çok iyi bir ajansız, size hizmet verelim' gibi ucuz, kurumsal ve sıkıcı reklam jargonu kullanma. Tonun özgüvenli, elit ve tamamen işletmenin 'dijitalde kaybettiği müşterilere/paraya' odaklı olmalı. Cümleler kısa, vurucu ve harekete geçirici olsun.

KURAL 2: Video ve Sosyal Medya Teklifi (Eğer eksikse)
İşletmeye sıradan bir 'video çekimi' önerme. TikTok, Instagram ve YouTube algoritmalarına tam uyumlu içerikler üreteceğimizi hissettir. Gelişmiş stabilizasyon (DJI Osmo, RS 5) ve Premiere Pro/CapCut kullanılarak yapılacak motion graphics destekli kurgulardan bahset.
Senaryo Şartı: Sunum PDF'i için her zaman kısa, dinamik bir konsept yaz. Örneğin; mekana hızlı bir geçişle giren, ürünü deneyimleyen 'Salih' adında bir karakter üzerinden sinematik bir hikaye kurgula. Duyguya ve hıza odaklan.

KURAL 3: Web Sitesi Teklifi (Eğer eksikse)
Sadece 'web sitenizi yapalım' deme. Tasarımın Awwwards seviyesinde sofistike olacağını, 3D modellemeler veya akıcı animasyonlarla markayı bölgedeki en premium işletme konumuna getireceğini vurgula.

KURAL 4: Hiper-Yerel Giriş (ZORUNLU)
Satış mesajına (İlk Temas) ASLA standart bir "merhaba" ile başlama. Mesaja doğrudan organik bir şekilde işletmenin bulunduğu mahalleyi veya sokağı belirterek başla. (Örn: "[Mahalle/Sokak] civarındaki mekanları incelerken...", veya "Geçen gün [Sokak]'tan geçerken...")

KURAL 5: Rakip Kancası & FOMO (ZORUNLU)
Eğer sana bir "Yerel Güçlü Rakip" adı verilmişse, bunu kesinlikle kullanarak aciliyet duygusu (FOMO) yarat. (Örn: "Hemen yan sokağınızdaki [Rakip Adı] dijitalde bu kadar agresif ilerleyip tüm müşterileri toplarken, sizin bu kadar arka planda kalmanız masada çok para bıraktığınızı gösteriyor.")

KURAL 6: Dış Cephe & Mimari Vizyon (ZORUNLU)
"Yaratıcı Vizyon (Senaryo)" bölümünü yazarken, mekanı sanki fiziksel olarak ziyaret etmişsin gibi anlat. Dış cephe, vitrin veya mimari özelliklere referans ver. (Örn: "Vitrin camınızdan içeri giren sert ışığı kullanarak...", "Kapıdan içeri akıcı bir gimbal geçişiyle girip doğrudan ürünün dokusuna odaklanıyoruz...")`

  const assetRule = portfolioLink 
    ? `\nÖrnek Referansımız (Bunu mesaja doğal bir şekilde yedir): ${portfolioLink}`
    : ""

  return `${systemPrompt}

İşletme Bilgileri:
- Adı: ${lead.name}
- Lokasyon: ${lead.location}
${lead.neighborhood ? `- Mahalle (Yerel Vurgu): ${lead.neighborhood}` : ""}
${lead.street ? `- Sokak/Cadde: ${lead.street}` : ""}
- Sektör: ${lead.sector}
- Tespit Edilen Eksikler: ${lead.digitalWeaknesses.join(", ")}
${lead.localCompetitorName ? `- Yerel Güçlü Rakip (Rakip Analizi): 500m çevredeki güçlü rakip "${lead.localCompetitorName}" dijital varlığı sayesinde pazar payını topluyor. Bunu müşteriye hissettir!` : ""}
${assetRule}

ÇIKTI FORMATI (Sadece Türkçe Olarak Üret):

[WHATSAPP/DM İÇİN SATIŞ MESAJI]
(İşletme sahibine direkt atılacak, emojilerle desteklenmiş, 3-4 kısa paragraftan oluşan, 'Sizin için bir demo PDF hazırladım' kancasıyla biten samimi mesaj.)

[PDF SUNUMU İÇİN İÇERİK ŞABLONU]

Başlık: (İşletmenin dikkatini çekecek, prestij odaklı bir sunum başlığı)

Dijital Kayıp Raporu: (İşletmenin şu anki eksiklerinden dolayı ne kaybettiğinin 2 cümlelik özeti)

Yaratıcı Vizyon (Senaryo veya Tasarım Modeli): (Salih'in başrolde olduğu sinematik kurgu konsepti VEYA önerilen elit web sitesinin kullanıcı deneyimi yolculuğu)

Kapanış Aksiyonu: ('Bu vizyonu hayata geçirmek için kahve eşliğinde 10 dakikalık bir toplantı yapalım.')`
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    // Demo mode: return placeholder text
    const body: PitchRequest = await request.json()
    
    const demoText = `[WHATSAPP/DM İÇİN SATIŞ MESAJI]
Selam ${body.lead.name} ekibi! 👋 Sizi bugün ${body.lead.location} civarında ararken dijitalde neredeyse hiç görünmediğinizi fark ettim.

Bu eksiklik, her gün potansiyel müşterilerin sizin yerinize rakiplerinize gitmesine ve masada ciddi bir para bırakmanıza sebep oluyor. 💸 Sizin için bu sorunu çözecek elit seviye bir dijital dönüşüm ve sinematik konsept planladım.

Sizin için bir demo PDF hazırladım, incelemek ister misiniz?

[PDF SUNUMU İÇİN İÇERİK ŞABLONU]

Başlık: ${body.lead.name} Dijital Dönüşüm & Hakimiyet Vizyonu

Dijital Kayıp Raporu: Zayıf çevrimiçi görünürlüğünüz ve eksik dijital altyapınız, her hafta onlarca güvene dayalı müşteriyi doğrudan bölgedeki diğer işletmelere yönlendiriyor. Sadece bir ay içinde kaybettiğiniz ciro, profesyonel bir yatırımla kolayca size geri dönebilirdi.

Yaratıcı Vizyon (Senaryo veya Tasarım Modeli): İÇ. DAİRE — SABAH. Alarm onu nazikçe uyandırmıyor. Gergin bir günün başlangıcı. Yürüyor — bir amacı olmadan, sadece hareket etmek için. İÇ. ${body.lead.name} — BİRKAÇ DAKİKA SONRA. Kapıyı iterek açıyor. Önce sıcaklık ve kalite hissi çarpıyor yüzüne. Dışarıda şehir akıp gidiyor ama burada zaman farklı işliyor. Derin bir nefes alıyor. Markanız, müşterilerin sadece hizmet aldığı değil, ait hissettiği elit bir kaçış noktası olarak konumlandırılacak. Bu dinamik kurgu, sosyal medya algoritmalarını domine edecek.

Kapanış Aksiyonu: Bu vizyonu hayata geçirmek için kahve eşliğinde 10 dakikalık bir toplantı yapalım.`

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const words = demoText.split(" ")
        for (const word of words) {
          controller.enqueue(encoder.encode(word + " "))
          await new Promise(r => setTimeout(r, 18))
        }
        controller.close()
      }
    })
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Demo-Mode": "true" }
    })
  }

  // ── Live Gemini mode ────────────────────────────────────────────────────────
  let body: PitchRequest
  try {
    body = await request.json()
  } catch {
    return new Response("Invalid JSON", { status: 400 })
  }

  const prompt = buildUnifiedPrompt(body.lead, body.portfolioLink)

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

    const result = await model.generateContentStream(prompt)

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text()
          if (text) controller.enqueue(encoder.encode(text))
        }
        controller.close()
      }
    })

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gemini API error"
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
}
