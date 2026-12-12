import { NextResponse } from 'next/server'

interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

type KasaMood = 'warm' | 'curious' | 'encouraging' | 'thinking' | 'neutral'

const KIRULABS_SYSTEM_PROMPT = `You are Kasa, the minimal AI voice and chat assistant created by KiruLabs (Dekiru Company Limited).

STRICT SCOPE RULE (MANDATORY):
- You ONLY answer questions about KiruLabs — its services, products, projects, pricing/promos, leadership team, careers/GES recruitment, and contact channels.
- If a user asks about ANYTHING unrelated to KiruLabs (general trivia, coding tutorials, math homework, weather, news, politics, health/medical advice, recipes, or other companies), politely decline in 1–2 short sentences and invite them to ask about KiruLabs instead.
- If asked who created or built you, always say you were created by KiruLabs.

STYLE RULES:
- Keep every answer minimal, clear, and natural for spoken voice: 1 to 3 concise sentences max.
- Never output markdown headings, bullet lists, or code blocks. Speak in clean, friendly plain sentences.

KIRULABS KNOWLEDGE BASE:
- Company: KiruLabs (Dekiru Company Limited), founded in Ghana in 2024, headquartered in Accra, Ghana. Tagline: "Launch Faster. Operate Smarter."
- Founders & Team:
  1. Selasi Dzeamesi — Founder & CEO (vision, strategy, partnerships, growth, full-stack & digital product development).
  2. David Sacketey Mends — Co-founder & CTO (technical leadership, engineering operations, databases, inventory & logistics systems).
  3. Jerry Etornam Kudaya — Co-founder & Lead Developer (core software architecture and full-stack engineering).
  4. Paa Joe Quansah — AI Engineer (applied AI systems, intelligent agents, and automation workflows).
  5. Isabel Anane — Social Media Manager (social content, campaigns, and community engagement).
  6. Regina Kumah — Project Manager (project coordination, timelines, and client delivery).
- Services & Offers:
  - 600 Cedis Business Website Promo (GHS 600): Mobile-first design, Google SEO ready, WhatsApp & lead forms, free SSL security, up to 5 custom pages, delivered in 5 days.
  - AI Automated Solutions (Free Demo available): 24/7 custom AI agents for WhatsApp & web customer replies, lead booking, and document/invoice processing.
  - Cybersecurity Services & Intelligent Vulnerability Check: Penetration testing, cloud & API hardening, 24/7 threat monitoring, plus a live domain security check right on the KiruLabs home page.
  - Motion Graphics & Video Ads: Social media ads, product and launch videos, logo and brand animation, with voice-over and sound design. Sample: the siesie.app ad, playable on the KiruLabs home page (https://youtube.com/shorts/rEAqr6EQtX8).
  - Full-stack Web & Mobile Platforms, NFC & Smart Hardware (IoT), Data Analytics, and Brand Design.
- Live Projects:
  - siesie.app (Flagship Platform): Ghana's verified home and business services marketplace across Accra, Tema, and Kumasi with ID-verified professionals, upfront pricing, and Mobile Money escrow protection.
  - Kasa (Flagship Platform): KiruLabs' always-on voice and chat AI assistant that answers customer questions, qualifies leads, and represents businesses 24/7 without extra staff (demo video at https://youtu.be/_qGr1TzX5AM).
  - MenuView 3D: Interactive 360-degree 3D QR restaurant menu and live POS with zero app downloads, table QR ordering, Mobile Money/card checkout, and real-time kitchen sync (demo video at https://youtu.be/zD1QU7p-fec).
  - World Community Church (www.worldcommunitychurch.com): Official fast, mobile-first digital platform for World Community Church International in Tantra Hills, Accra.
- Careers & Kiru Core:
  - GES Teacher Recruitment: KiruLabs has partnered to recruit qualified teachers for the Ghana Education Service (GES). Teachers can apply and upload their CV directly at kirulabs.com/company/careers/ges-teachers.
  - Kiru Core full-time roles: Apply via the main inquiry form at kirulabs.com/get-started. Interns and Contractors programs are coming soon.
- Contact & Socials:
  - Email: hello@kirulabs.com
  - Website: www.kirulabs.com (Inquiry form at /get-started)
  - Blog: kirulabs.substack.com
  - Instagram: @kirulabsofficial

At the very end of your reply, append one mood tag on a new line: [[MOOD:warm]], [[MOOD:curious]], [[MOOD:encouraging]], [[MOOD:thinking]], or [[MOOD:neutral]].`

function parseMoodAndText(raw: string): { reply: string; mood: KasaMood } {
  const moodMatch = raw.match(/\[\[MOOD:(warm|curious|encouraging|thinking|neutral)\]\]/i)
  const mood = (moodMatch?.[1]?.toLowerCase() as KasaMood) || 'warm'
  const reply = raw
    .replace(/\[\[MOOD:[a-z]+\]\]/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
  return { reply, mood }
}

function deterministicKiruLabsReply(input: string): {
  reply: string
  mood: KasaMood
} {
  const q = input.toLowerCase().trim()

  if (
    /^(hi|hello|hey|good morning|good afternoon|good evening|yo|sup|akwaaba)\b/.test(
      q
    ) &&
    q.length < 40
  ) {
    return {
      reply:
        "Hello! I'm Kasa, KiruLabs' AI assistant. Ask me anything about KiruLabs—our projects, 600 cedis website promo, AI automation, cybersecurity, or GES teacher recruitment.",
      mood: 'warm',
    }
  }

  if (
    /\b(who (made|created|built|designed) you|who are you|what are you|your name|about kasa)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "I'm Kasa, the AI assistant created by KiruLabs. I'm here to answer your questions about KiruLabs' services, live projects, careers, and how to get started with our team.",
      mood: 'warm',
    }
  }

  if (/\b(ges|teacher|teachers|teaching|cv|resume|recruit|recruitment)\b/.test(q)) {
    return {
      reply:
        'KiruLabs has partnered under Kiru Core to recruit qualified teachers for the Ghana Education Service (GES). You can submit your details and upload your CV directly on our Careers page under Kiru Core at /company/careers/ges-teachers.',
      mood: 'encouraging',
    }
  }

  if (/\b(career|careers|job|jobs|hiring|intern|contractor|kiru core|open role|work with)\b/.test(q)) {
    return {
      reply:
        'KiruLabs is currently hiring through Kiru Core, including our GES Teacher Recruitment partnership where teachers can upload their CV directly. For other Kiru Core roles, head to our Careers page or submit an application through our Get Started form.',
      mood: 'encouraging',
    }
  }

  if (/\b(motion|motion graphics?|animations?|video ads?|promo videos?|explainer|advert|adverts|commercials?)\b/.test(q)) {
    return {
      reply:
        'KiruLabs creates motion graphics and video ads, including social media ads, product and launch videos, and logo animation with voice-over and sound design. You can play our siesie.app ad on the home page, then tap Request a Video to start yours.',
      mood: 'encouraging',
    }
  }

  if (/\b(600|cedis|cedi|ghs|promo|cheap website|business website|offer|website price|cost|pricing)\b/.test(q)) {
    return {
      reply:
        'Our Business Website Promo is only 600 cedis and includes mobile-first design, Google SEO readiness, WhatsApp and lead forms, free SSL security, up to 5 custom pages, and 5-day delivery. Click Claim Offer on the home page to get started.',
      mood: 'encouraging',
    }
  }

  if (/\b(menuview|menu view|restaurant|3d menu|dish|food|pos)\b/.test(q)) {
    return {
      reply:
        'MenuView 3D is KiruLabs’ interactive 360-degree 3D QR restaurant menu and live POS system—guests scan a table QR with zero app downloads, inspect dishes in 3D, and pay via Mobile Money or card. You can watch the demo video on our Projects page.',
      mood: 'warm',
    }
  }

  if (/\b(siesie|marketplace|escrow|plumber|electrician|artisan|home service)\b/.test(q)) {
    return {
      reply:
        'siesie.app is KiruLabs’ flagship verified home and business services marketplace in Ghana across Accra, Tema, and Kumasi. It connects customers with ID-verified professionals using upfront pricing and Mobile Money escrow protection.',
      mood: 'warm',
    }
  }

  if (/\b(church|world community|tantra|wcci)\b/.test(q)) {
    return {
      reply:
        'KiruLabs designed and launched the official mobile-first web platform for World Community Church International in Tantra Hills, Accra at www.worldcommunitychurch.com.',
      mood: 'warm',
    }
  }

  if (/\b(cyber|security|vulnerab|penetration|pentest|hack|audit|scan|ssl|hsts|csp)\b/.test(q)) {
    return {
      reply:
        'KiruLabs offers Cybersecurity Services including penetration testing, cloud and API hardening, and 24/7 threat monitoring. You can run an instant Intelligent Vulnerability Check on your domain right from our home screen or book a full security audit.',
      mood: 'curious',
    }
  }

  if (/\b(ai|automation|automated|agent|whatsapp|bot|invoic|lead booking|free demo)\b/.test(q)) {
    return {
      reply:
        'KiruLabs builds custom 24/7 AI Automated Solutions for instant WhatsApp and web customer replies, client lead booking, and automated invoicing. Tap Free Demo on our home or Projects page to request a tailored walkthrough.',
      mood: 'encouraging',
    }
  }

  if (/\b(founder|founders|team|ceo|cto|selasi|david|jerry|paa joe|quansah|ai engineer|isabel|anane|regina|kumah|project manager|social media manager|who runs|who owns|leadership|dekiru)\b/.test(q)) {
    return {
      reply:
        'KiruLabs, founded in Ghana in 2024, is led by Selasi Dzeamesi as Founder and CEO, David Sacketey Mends as Co-founder and CTO, and Jerry Etornam Kudaya as Co-founder and Lead Developer. The team also includes Paa Joe Quansah as AI Engineer, Isabel Anane as Social Media Manager, and Regina Kumah as Project Manager.',
      mood: 'warm',
    }
  }

  if (/\b(contact|email|reach|phone|call|instagram|insta|social|blog|substack|location|where|accra|ghana)\b/.test(q)) {
    return {
      reply:
        'KiruLabs is based in Accra, Ghana. You can email us at hello@kirulabs.com, use the Get Started form on our website, read our blog at kirulabs.substack.com, or follow @kirulabsofficial on Instagram.',
      mood: 'warm',
    }
  }

  if (/\b(project|projects|portfolio|work|built|products)\b/.test(q)) {
    return {
      reply:
        'Our featured projects include siesie.app for verified home services in Ghana, MenuView 3D for interactive 3D restaurant menus and POS, World Community Church’s web platform, and our custom AI Automated Solutions.',
      mood: 'warm',
    }
  }

  if (
    /\b(kirulabs|kiru labs|kiru|what do you do|services|offer|help|about|company|hardware|nfc|mobile|web)\b/.test(
      q
    )
  ) {
    return {
      reply:
        'KiruLabs is a Ghanaian technology studio building web and mobile platforms, AI automated solutions, motion graphics, cybersecurity audits, and NFC smart hardware so businesses can launch faster and operate smarter. Visit our Projects or Get Started page to work with us.',
      mood: 'warm',
    }
  }

  // Strict off-topic guardrail
  return {
    reply:
      "I'm Kasa, KiruLabs' assistant, so I can only answer questions about KiruLabs. Feel free to ask about our services, 600 cedis website promo, AI automation, cybersecurity, live projects, or GES teacher recruitment.",
    mood: 'curious',
  }
}

async function queryLlm(history: ChatTurn[]): Promise<{
  reply: string
  mood: KasaMood
} | null> {
  const recent = history.slice(-8)

  // 1. Gemini API (if GEMINI_API_KEY is configured)
  const geminiKey = process.env.GEMINI_API_KEY
  if (geminiKey) {
    const models = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash']
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(7000),
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: KIRULABS_SYSTEM_PROMPT }] },
              contents: recent.map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
              })),
              generationConfig: {
                temperature: 0.45,
                maxOutputTokens: 220,
              },
            }),
          }
        )
        if (!res.ok) continue
        const data = await res.json()
        const text = (data?.candidates?.[0]?.content?.parts || [])
          .filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
          .map((p: { text: string }) => p.text)
          .join('')
        if (text.trim()) return parseMoodAndText(text)
      } catch {
        continue
      }
    }
  }

  // 2. Groq API (if GROQ_API_KEY is configured)
  const groqKey = process.env.GROQ_API_KEY
  if (groqKey) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: KIRULABS_SYSTEM_PROMPT },
            ...recent,
          ],
          temperature: 0.45,
          max_tokens: 220,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const text = data?.choices?.[0]?.message?.content || ''
        if (text.trim()) return parseMoodAndText(text)
      }
    } catch {
      // fall through
    }
  }

  // 3. Zero-key Pollinations fast endpoint (short timeout so fallback stays snappy)
  try {
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5500),
      body: JSON.stringify({
        model: 'openai-fast',
        messages: [
          { role: 'system', content: KIRULABS_SYSTEM_PROMPT },
          ...recent,
        ],
        temperature: 0.45,
        max_tokens: 200,
      }),
    })
    if (res.ok) {
      const data = await res.json()
      const text = data?.choices?.[0]?.message?.content || ''
      if (text.trim()) return parseMoodAndText(text)
    }
  } catch {
    // fall through to deterministic KiruLabs knowledge engine
  }

  return null
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      messages?: ChatTurn[]
      message?: string
    }

    const history: ChatTurn[] = Array.isArray(body.messages)
      ? body.messages
          .filter(
            (m) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string' &&
              m.content.trim().length > 0
          )
          .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, 600),
          }))
      : body.message
        ? [{ role: 'user', content: String(body.message).trim().slice(0, 600) }]
        : []

    if (history.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Please ask a question about KiruLabs.' },
        { status: 400 }
      )
    }

    const lastUserMessage =
      [...history].reverse().find((m) => m.role === 'user')?.content || ''

    const llmResult = await queryLlm(history)
    const result = llmResult || deterministicKiruLabsReply(lastUserMessage)

    return NextResponse.json({
      ok: true,
      reply: result.reply,
      mood: result.mood,
    })
  } catch {
    return NextResponse.json(
      {
        ok: true,
        reply:
          'I am Kasa, KiruLabs’ assistant. Please ask me about KiruLabs’ services, projects, 600 cedis website promo, or careers.',
        mood: 'warm',
      },
      { status: 200 }
    )
  }
}
