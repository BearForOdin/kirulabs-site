export type KasaCallState = 'idle' | 'listening' | 'thinking' | 'speaking'
export type KasaMood = 'warm' | 'curious' | 'encouraging' | 'thinking' | 'neutral'
export type MouthPoseId = 0 | 1 | 2 | 3 | 4 | 5

export interface VisemeWeights {
  pose: MouthPoseId
  intensity: number
}

export interface WordBoundary {
  text: string
  offsetMs: number
  durationMs: number
}

export interface VisemeKeyframe {
  startMs: number
  endMs: number
  pose: MouthPoseId
}

const SAVGOL_13_QUAD_COEFFS = [
  -11, 0, 9, 16, 21, 24, 25, 24, 21, 16, 9, 0, -11,
] as const
const SAVGOL_13_NORM = 143
const MOTION_STEP_SEC = 1 / 25

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

class SavGol13Filter {
  private window: number[] = new Array(13).fill(0)
  private initialized = false
  private accum = 0
  private prevOut = 0
  private currOut = 0

  step(rawValue: number, dt: number): number {
    if (!this.initialized) {
      this.window.fill(rawValue)
      this.initialized = true
      this.prevOut = rawValue
      this.currOut = rawValue
      return rawValue
    }

    this.accum += dt
    while (this.accum >= MOTION_STEP_SEC) {
      this.accum -= MOTION_STEP_SEC
      this.window.shift()
      this.window.push(rawValue)

      let acc = 0
      for (let i = 0; i < 13; i++) {
        acc += this.window[i] * SAVGOL_13_QUAD_COEFFS[i]
      }
      this.prevOut = this.currOut
      this.currOut = acc / SAVGOL_13_NORM
    }

    const alpha = clamp(this.accum / MOTION_STEP_SEC, 0, 1)
    return this.prevOut + (this.currOut - this.prevOut) * alpha
  }
}

class BlinkController {
  private nextBlinkAt = 2.2 + Math.random() * 2.0
  private blinkAge = -1
  private blinkDur = 0.2

  step(elapsed: number, dt: number): number {
    if (this.blinkAge < 0 && elapsed >= this.nextBlinkAt) {
      this.blinkAge = 0
      this.blinkDur = 0.19 + Math.random() * 0.035
    }
    if (this.blinkAge < 0) return 0

    this.blinkAge += dt
    const t = this.blinkAge / this.blinkDur
    if (t >= 1) {
      this.blinkAge = -1
      this.nextBlinkAt = elapsed + 2.5 + Math.random() * 3.1
      return 0
    }

    let weight = 0
    if (t < 0.32) {
      weight = Math.sin((t / 0.32) * Math.PI * 0.5)
    } else if (t < 0.44) {
      weight = 1
    } else {
      const ease = 1 - (t - 0.44) / 0.56
      weight = ease * ease * (3 - 2 * ease)
    }
    return clamp(weight * weight * (1.25 - 0.25 * weight), 0, 1)
  }
}

const MOOD_BIAS: Record<
  KasaMood,
  { yaw: number; pitch: number; roll: number; brow: number; asym: number }
> = {
  warm: { yaw: 0.0012, pitch: 0.0005, roll: 0.0045, brow: 0.0004, asym: 0 },
  curious: { yaw: 0.0024, pitch: -0.0012, roll: 0.0085, brow: 0.0011, asym: 0.0005 },
  encouraging: { yaw: 0.001, pitch: 0.0008, roll: 0.0055, brow: 0.001, asym: 0.0001 },
  thinking: { yaw: -0.003, pitch: -0.0015, roll: -0.008, brow: -0.0003, asym: 0.0003 },
  neutral: { yaw: 0, pitch: 0, roll: 0, brow: 0, asym: 0 },
}

export class KasaMotionEngine {
  private elapsed = 0
  private yawFilter = new SavGol13Filter()
  private pitchFilter = new SavGol13Filter()
  private rollFilter = new SavGol13Filter()
  private txFilter = new SavGol13Filter()
  private tyFilter = new SavGol13Filter()
  private browFilter = new SavGol13Filter()
  private asymFilter = new SavGol13Filter()
  private blinkCtrl = new BlinkController()
  private fastSpeechEnv = 0
  private slowSpeechEnv = 0
  private speechNodImpulse = 0
  private browRaise = 0
  private browAsym = 0

  step(input: {
    dt: number
    callState: KasaCallState
    mood: KasaMood
    speechAmp: number
  }) {
    const { dt, callState, mood, speechAmp } = input
    this.elapsed += dt
    const t = this.elapsed

    const breath =
      0.5 + 0.42 * Math.sin(t * 1.12) + 0.08 * Math.sin(t * 2.24 - 0.6)

    this.fastSpeechEnv = damp(this.fastSpeechEnv, speechAmp, 14, dt)
    this.slowSpeechEnv = damp(this.slowSpeechEnv, speechAmp, 2.4, dt)
    const speechOnset = Math.max(0, this.fastSpeechEnv - this.slowSpeechEnv)
    if (callState === 'speaking' && speechOnset > 0.08) {
      this.speechNodImpulse = clamp(
        this.speechNodImpulse + speechOnset * dt * 4.0,
        0,
        1
      )
    }
    this.speechNodImpulse = damp(this.speechNodImpulse, 0, 3.6, dt)

    const bias = MOOD_BIAS[mood] || MOOD_BIAS.warm

    const driftYaw =
      Math.sin(t * 0.31) * 0.0024 +
      Math.sin(t * 0.53 + 1.1) * 0.0014 +
      Math.cos(t * 0.19 + 0.4) * 0.001
    const driftPitch =
      Math.sin(t * 0.41 + 0.6) * 0.0014 + Math.cos(t * 0.23) * 0.0008
    const driftRoll =
      Math.sin(t * 0.37) * 0.0068 + Math.sin(t * 0.61 + 2.0) * 0.0032

    let rawYaw = driftYaw * 0.55 + bias.yaw * 0.65
    let rawPitch = driftPitch * 0.55 + bias.pitch * 0.65
    let rawRoll = driftRoll * 0.6 + bias.roll * 0.65

    if (callState === 'speaking') {
      const speakPhraseWave =
        Math.sin(t * 1.15) * (0.35 + 0.65 * this.slowSpeechEnv)
      rawYaw +=
        bias.yaw * 0.45 + speakPhraseWave * 0.003 + Math.sin(t * 0.67) * 0.0016
      rawPitch += this.speechNodImpulse * 0.0042 - this.slowSpeechEnv * 0.0012
      rawRoll +=
        Math.sin(t * 0.79 + 0.5) * 0.005 * (0.4 + 0.6 * this.slowSpeechEnv)
    } else if (callState === 'listening') {
      rawYaw += bias.yaw * 0.5 + Math.sin(t * 0.29) * 0.0015
      rawRoll += 0.0045 + bias.roll * 0.4
    } else if (callState === 'thinking') {
      rawYaw += bias.yaw * 0.9
      rawPitch += -0.0015 + Math.sin(t * 0.35) * 0.0008
      rawRoll += -0.005 + bias.roll * 0.55
    }

    const rawTx = rawYaw * 0.24
    const rawTy = (breath - 0.5) * 0.0016 + rawPitch * 0.22
    const rawBrow =
      bias.brow +
      (callState === 'speaking'
        ? this.speechNodImpulse * 0.0012 + this.slowSpeechEnv * 0.0005
        : 0)
    const rawAsym = bias.asym + Math.sin(t * 0.47 + 0.3) * 0.0002

    const yaw = clamp(this.yawFilter.step(rawYaw, dt), -0.0095, 0.0095)
    const pitch = clamp(this.pitchFilter.step(rawPitch, dt), -0.0075, 0.0075)
    const roll = clamp(this.rollFilter.step(rawRoll, dt), -0.02, 0.02)
    const tx = clamp(this.txFilter.step(rawTx, dt), -0.0028, 0.0028)
    const ty = clamp(this.tyFilter.step(rawTy, dt), -0.0032, 0.0032)

    this.browRaise = damp(
      this.browRaise,
      clamp(this.browFilter.step(rawBrow, dt), -0.0012, 0.0022),
      6.5,
      dt
    )
    this.browAsym = damp(
      this.browAsym,
      clamp(this.asymFilter.step(rawAsym, dt), -0.0008, 0.0008),
      5.5,
      dt
    )

    return {
      breath,
      yaw,
      pitch,
      roll,
      tx,
      ty,
      browRaise: this.browRaise,
      browAsym: this.browAsym,
      blink: this.blinkCtrl.step(t, dt),
    }
  }
}

export function extractWordPoses(rawWord: string): MouthPoseId[] {
  const word = rawWord.toLowerCase().replace(/[^a-z']/g, '')
  if (!word) return [1]

  const poses: MouthPoseId[] = []
  let i = 0
  while (i < word.length) {
    const two = word.slice(i, i + 2)
    const ch = word[i]
    if ((ch === 'm' || ch === 'b' || ch === 'p') && i === 0 && word.length >= 3) {
      poses.push(0)
      i++
      continue
    }
    if ((ch === 'f' || ch === 'v' || two === 'ph') && poses.length < 2) {
      poses.push(5)
      i += two === 'ph' ? 2 : 1
      continue
    }
    if (ch === 'w' && i === 0) {
      poses.push(3)
      i++
      continue
    }
    if ('aeiouy'.includes(ch)) {
      let cluster = ''
      while (i < word.length && 'aeiouy'.includes(word[i])) {
        cluster += word[i]
        i++
      }
      if (cluster === 'e' && i === word.length && poses.length > 0) continue
      if (/oo|ou|ow|oa|o|u/.test(cluster) && !/ai|ei|ee|ea/.test(cluster)) {
        poses.push(3)
      } else if (/ee|ea|ie|ei|i|y/.test(cluster) && !/a/.test(cluster)) {
        poses.push(4)
      } else if (/a/.test(cluster)) {
        poses.push(2)
      } else {
        poses.push(1)
      }
      continue
    }
    i++
  }

  const deduped: MouthPoseId[] = []
  for (const p of poses) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== p) {
      deduped.push(p)
    }
  }
  return deduped.length > 0 ? deduped.slice(0, 3) : [1]
}

export function buildVisemeTimeline(
  boundaries: WordBoundary[]
): VisemeKeyframe[] {
  const keyframes: VisemeKeyframe[] = []
  for (const b of boundaries) {
    const poses = extractWordPoses(b.text)
    const dur = Math.max(95, b.durationMs || 170)
    const maxSlots = Math.max(1, Math.min(poses.length, Math.round(dur / 95)))
    const selected = poses.slice(0, maxSlots)
    const slice = dur / selected.length
    selected.forEach((pose, idx) => {
      keyframes.push({
        startMs: b.offsetMs + idx * slice,
        endMs: b.offsetMs + (idx + 1) * slice,
        pose,
      })
    })
  }
  return keyframes
}

const CLOSED_VISEME: VisemeWeights = { pose: 0, intensity: 0 }

export function sampleVisemeAt(
  timeline: VisemeKeyframe[],
  timeMs: number,
  audioLevel: number,
  highFreqRatio: number
): VisemeWeights {
  const amp = Math.min(1, Math.max(0, audioLevel))
  if (amp < 0.055) return CLOSED_VISEME

  if (timeline.length > 0) {
    const t = timeMs + 22
    let activePose: MouthPoseId | null = null
    for (let i = 0; i < timeline.length; i++) {
      const kf = timeline[i]
      if (t >= kf.startMs - 15 && t <= kf.endMs + 25) {
        activePose = kf.pose
        break
      }
    }
    if (activePose !== null) {
      if (amp < 0.16 && (activePose === 2 || activePose === 3 || activePose === 4)) {
        return { pose: 1, intensity: amp }
      }
      if (activePose === 2 && amp < 0.3) {
        return { pose: 1, intensity: amp }
      }
      return { pose: activePose, intensity: amp }
    }
  }

  if (amp < 0.34) return { pose: 1, intensity: amp }
  if (highFreqRatio > 0.48) return { pose: 4, intensity: amp }
  if (highFreqRatio < 0.24) return { pose: 3, intensity: amp }
  return { pose: 2, intensity: amp }
}
