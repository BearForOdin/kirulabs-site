import { NextResponse } from 'next/server'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

export const runtime = 'nodejs'

const DEFAULT_VOICE = 'en-US-AvaNeural'
const ALLOWED_FEMALE_VOICES = new Set([
  'en-US-AvaNeural',
  'en-NG-EzinneNeural',
  'en-KE-AsiliaNeural',
  'en-GB-SoniaNeural',
  'en-ZA-LeahNeural',
  'en-US-EmmaNeural',
])

interface WordBoundary {
  text: string
  offsetMs: number
  durationMs: number
}

interface TtsCacheEntry {
  audioBase64: string
  mimeType: string
  boundaries: WordBoundary[]
}

const ttsCache = new Map<string, TtsCacheEntry>()
const MAX_CACHE = 40

function normalizeForTts(text: string): string {
  return text
    .replace(/\u2019/g, "'")
    .replace(/\u2018/g, "'")
    .replace(/\u201c/g, '"')
    .replace(/\u201d/g, '"')
    .replace(/\u2014/g, ', ')
    .replace(/\u2013/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 700)
}

async function synthesizeEdgeTts(
  text: string,
  voice: string
): Promise<TtsCacheEntry> {
  const tts = new MsEdgeTTS()
  try {
    await tts.setMetadata(
      voice,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
      { wordBoundaryEnabled: true }
    )

    const { audioStream, metadataStream } = tts.toStream(text)
    const chunks: Buffer[] = []
    const boundaries: WordBoundary[] = []

    if (metadataStream) {
      metadataStream.on('data', (raw: Buffer | string) => {
        try {
          const parsed = JSON.parse(raw.toString()) as {
            Metadata?: Array<{
              Type?: string
              Data?: {
                Offset?: number
                Duration?: number
                text?: { Text?: string } | string
              }
            }>
          }
          if (Array.isArray(parsed.Metadata)) {
            for (const item of parsed.Metadata) {
              if (item?.Type === 'WordBoundary' && item.Data) {
                const wordText =
                  typeof item.Data.text === 'string'
                    ? item.Data.text
                    : item.Data.text?.Text || ''
                if (wordText) {
                  boundaries.push({
                    text: wordText,
                    offsetMs: Math.round(((item.Data.Offset || 0) / 10000) * 100) / 100,
                    durationMs: Math.round(((item.Data.Duration || 0) / 10000) * 100) / 100,
                  })
                }
              }
            }
          }
        } catch {
          // ignore malformed metadata chunk
        }
      })
    }

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('TTS synthesis timed out'))
      }, 9000)

      audioStream.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      })
      audioStream.on('end', () => {
        clearTimeout(timeout)
        resolve()
      })
      audioStream.on('error', (err: Error) => {
        clearTimeout(timeout)
        reject(err)
      })
    })

    const audioBuffer = Buffer.concat(chunks)
    if (audioBuffer.length === 0) {
      throw new Error('No audio generated')
    }

    return {
      audioBase64: audioBuffer.toString('base64'),
      mimeType: 'audio/mpeg',
      boundaries,
    }
  } finally {
    try {
      tts.close()
    } catch {
      // ignore close errors
    }
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      text?: string
      voice?: string
    }

    const clean = normalizeForTts(String(body.text || ''))
    if (!clean || !/[A-Za-z0-9]/.test(clean)) {
      return NextResponse.json(
        { ok: false, error: 'No speakable text provided.' },
        { status: 400 }
      )
    }

    const requestedVoice = String(body.voice || DEFAULT_VOICE)
    const voice = ALLOWED_FEMALE_VOICES.has(requestedVoice)
      ? requestedVoice
      : DEFAULT_VOICE

    const cacheKey = `${voice}::${clean}`
    const cached = ttsCache.get(cacheKey)
    if (cached) {
      return NextResponse.json({ ok: true, voice, ...cached })
    }

    const synthesized = await synthesizeEdgeTts(clean, voice)
    if (ttsCache.size >= MAX_CACHE) {
      const firstKey = ttsCache.keys().next().value
      if (firstKey) ttsCache.delete(firstKey)
    }
    ttsCache.set(cacheKey, synthesized)

    return NextResponse.json({ ok: true, voice, ...synthesized })
  } catch (err) {
    console.error('[Kasa TTS] Synthesis failed:', err)
    return NextResponse.json(
      { ok: false, error: 'Neural TTS unavailable' },
      { status: 502 }
    )
  }
}
