'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  KasaMotionEngine,
  type KasaCallState,
  type KasaMood,
  type MouthPoseId,
  type VisemeWeights,
} from './kasa-motion'

interface KasaFaceCanvasProps {
  callState: KasaCallState
  mood: KasaMood
  getViseme: () => VisemeWeights
  getSpeechLevel: () => number
  className?: string
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPortrait;
uniform sampler2D uMouthMid;
uniform sampler2D uMouthAh;
uniform sampler2D uMouthOh;
uniform sampler2D uMouthEe;
uniform sampler2D uMouthFv;
uniform sampler2D uExprBlink;

uniform vec2 uResolution;
uniform float uDarkMode;
uniform float uBreath;
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uHeadRoll;
uniform float uHeadTx;
uniform float uHeadTy;
uniform float uBrowRaise;
uniform float uBrowAsym;
uniform int uFromPose;
uniform int uToPose;
uniform float uMorphT;
uniform float uBlink;
uniform float uSpeakingGlow;
uniform float uListeningGlow;

const vec2 NECK_PIVOT  = vec2(0.504, 0.760);
const vec2 FACE_CENTER = vec2(0.504, 0.485);
const vec4 RECT_MOUTH  = vec4(210.0 / 768.0, 515.0 / 1024.0, 352.0 / 768.0, 240.0 / 1024.0);
const vec4 RECT_BLINK  = vec4(205.0 / 768.0, 345.0 / 1024.0, 365.0 / 768.0, 100.0 / 1024.0);

vec2 computePortraitUv(vec2 screenUv, vec2 res) {
  float canvasAspect = res.x / max(res.y, 1.0);
  float imgAspect = 768.0 / 1024.0;
  vec2 uv = screenUv;

  if (canvasAspect > imgAspect) {
    float scale = canvasAspect / imgAspect;
    uv.x = (uv.x - 0.5) * scale + 0.5;
    uv = (uv - vec2(0.504, 0.455)) * 1.02 + vec2(0.504, 0.455);
  } else {
    float scale = imgAspect / canvasAspect;
    uv.y = (uv.y - 0.455) * scale + 0.455;
    uv = (uv - vec2(0.504, 0.455)) * 0.96 + vec2(0.504, 0.455);
  }
  return uv;
}

vec3 renderKiruLabsBackdrop(vec2 uv) {
  vec2 centered = uv - vec2(0.5, 0.45);
  float dist = length(centered * vec2(1.04, 0.92));
  float halo = exp(-dist * dist * 3.0);

  // Dark mode: deep KiruLabs obsidian + subtle purple studio glow
  vec3 darkOuter = vec3(0.035, 0.035, 0.042);
  vec3 darkInner = vec3(0.088, 0.082, 0.112);
  vec3 darkBg = mix(darkInner, darkOuter, smoothstep(0.06, 0.88, dist));
  darkBg += halo * (
    vec3(0.28, 0.12, 0.44) * uSpeakingGlow * 0.55 +
    vec3(0.10, 0.22, 0.28) * uListeningGlow * 0.45 +
    vec3(0.03, 0.02, 0.05) * (0.5 + 0.5 * uBreath)
  );

  // Light mode: clean KiruLabs studio zinc/white + soft purple aura
  vec3 lightOuter = vec3(0.945, 0.945, 0.955);
  vec3 lightInner = vec3(0.992, 0.990, 0.998);
  vec3 lightBg = mix(lightInner, lightOuter, smoothstep(0.08, 0.92, dist));
  lightBg = mix(lightBg, vec3(0.86, 0.78, 0.98), halo * uSpeakingGlow * 0.35);
  lightBg = mix(lightBg, vec3(0.80, 0.93, 0.92), halo * uListeningGlow * 0.32);

  return mix(lightBg, darkBg, uDarkMode);
}

vec4 samplePatch(sampler2D tex, vec2 uv, vec4 rect) {
  vec2 local = (uv - rect.xy) / rect.zw;
  if (local.x <= 0.0 || local.x >= 1.0 || local.y <= 0.0 || local.y >= 1.0) {
    return vec4(0.0);
  }
  return texture(tex, local);
}

vec3 evalMouthPose(int poseId, vec2 p, vec3 baseCol) {
  if (poseId == 0) return baseCol;
  vec4 mouthSample = vec4(0.0);
  if (poseId == 1) mouthSample = samplePatch(uMouthMid, p, RECT_MOUTH);
  else if (poseId == 2) mouthSample = samplePatch(uMouthAh, p, RECT_MOUTH);
  else if (poseId == 3) mouthSample = samplePatch(uMouthOh, p, RECT_MOUTH);
  else if (poseId == 4) mouthSample = samplePatch(uMouthEe, p, RECT_MOUTH);
  else if (poseId == 5) mouthSample = samplePatch(uMouthFv, p, RECT_MOUTH);
  return mix(baseCol, mouthSample.rgb, mouthSample.a);
}

void main() {
  vec2 uv = computePortraitUv(vUv, uResolution);

  float headMask = smoothstep(0.78, 0.62, uv.y);
  vec2 p = uv;
  p.x -= uHeadTx * headMask;
  p.y += uBreath * 0.0024 * (1.0 - headMask) - uHeadTy * headMask;

  if (abs(uHeadRoll) > 0.00004) {
    float ang = uHeadRoll * headMask;
    vec2 d = p - NECK_PIVOT;
    d.x *= 0.75;
    float c = cos(ang);
    float s = sin(ang);
    vec2 rot = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
    rot.x /= 0.75;
    p = NECK_PIVOT + rot;
  }

  vec2 fc = (p - FACE_CENTER) / vec2(0.22, 0.27);
  float faceDepth = exp(-dot(fc, fc) * 0.95);
  float headFollow = (0.38 + 0.62 * faceDepth) * headMask;
  p.x -= uHeadYaw * headFollow;
  p.y -= uHeadPitch * headFollow;

  float browGate = 1.0 - smoothstep(0.335, 0.354, p.y);
  if (browGate > 0.001 && (abs(uBrowRaise) > 0.00003 || abs(uBrowAsym) > 0.00003)) {
    vec2 dL = (p - vec2(0.375, 0.320)) / vec2(0.090, 0.028);
    vec2 dR = (p - vec2(0.630, 0.318)) / vec2(0.090, 0.028);
    float wL = exp(-dot(dL, dL));
    float wR = exp(-dot(dR, dR));
    p.y += (wL * (uBrowRaise + uBrowAsym) + wR * (uBrowRaise - uBrowAsym)) * browGate;
  }

  vec4 basePortrait = texture(uPortrait, clamp(p, vec2(0.001), vec2(0.999)));
  float edgeFadeX = smoothstep(0.0, 0.11, p.x) * smoothstep(1.0, 0.89, p.x);
  float edgeFadeY = step(0.0, p.y) * step(p.y, 1.0);
  basePortrait.a *= edgeFadeX * edgeFadeY;

  vec3 col = basePortrait.rgb;

  if (uFromPose != 0 || uToPose != 0) {
    if (uFromPose == uToPose || uMorphT >= 0.995) {
      col = evalMouthPose(uToPose, p, col);
    } else if (uMorphT <= 0.005) {
      col = evalMouthPose(uFromPose, p, col);
    } else {
      vec3 colFrom = evalMouthPose(uFromPose, p, col);
      vec3 colTo   = evalMouthPose(uToPose, p, col);
      float t = uMorphT * uMorphT * uMorphT * (uMorphT * (uMorphT * 6.0 - 15.0) + 10.0);
      col = mix(colFrom, colTo, t);
    }
  }

  if (uBlink > 0.003) {
    vec4 blinkP = samplePatch(uExprBlink, p, RECT_BLINK);
    col = mix(col, blinkP.rgb, blinkP.a * uBlink);
  }

  float lightShift = clamp(1.0 + (fc.x * uHeadYaw * 1.8 - fc.y * uHeadPitch * 1.4) * faceDepth * headMask, 0.975, 1.025);
  col *= lightShift;

  vec3 studioBg = renderKiruLabsBackdrop(vUv);
  float edgeRim = smoothstep(0.12, 0.92, basePortrait.a) * (1.0 - smoothstep(0.72, 1.0, basePortrait.a));
  col += vec3(0.14, 0.08, 0.22) * edgeRim * uDarkMode * (0.45 + 0.55 * uSpeakingGlow);

  vec3 finalCol = mix(studioBg, col, basePortrait.a);
  vec2 vigUv = vUv - 0.5;
  finalCol *= (1.0 - dot(vigUv, vigUv) * mix(0.06, 0.30, uDarkMode));

  fragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Shader creation failed')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Shader compile error: ${log}`)
  }
  return shader
}

function createProgram(gl: WebGL2RenderingContext) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
  const program = gl.createProgram()
  if (!program) throw new Error('Program creation failed')
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(`Program link error: ${log}`)
  }
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  return program
}

function loadTexture(
  gl: WebGL2RenderingContext,
  url: string,
  placeholderRgba: [number, number, number, number],
  isDisposed: () => boolean,
  onLoad?: () => void
) {
  const tex = gl.createTexture()!
  gl.activeTexture(gl.TEXTURE8)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array(placeholderRgba)
  )
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    if (isDisposed()) return
    gl.activeTexture(gl.TEXTURE8)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    onLoad?.()
  }
  img.src = url

  return { tex, img }
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

const CLOSED_VISEME: VisemeWeights = { pose: 0, intensity: 0 }

export function KasaFaceCanvas({
  callState,
  mood,
  getViseme,
  getSpeechLevel,
  className = '',
}: KasaFaceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [fallbackMode, setFallbackMode] = useState(false)
  const propsRef = useRef({ callState, mood, getViseme, getSpeechLevel })
  propsRef.current = { callState, mood, getViseme, getSpeechLevel }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const onContextLost = (e: Event) => {
      e.preventDefault()
      setFallbackMode(true)
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false)

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    })
    if (!gl) {
      canvas.removeEventListener('webglcontextlost', onContextLost)
      setFallbackMode(true)
      return
    }

    let program: WebGLProgram
    try {
      program = createProgram(gl)
    } catch {
      setFallbackMode(true)
      return
    }

    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    let disposed = false
    const isDisposed = () => disposed
    let baseReady = false

    const loaded = {
      base: loadTexture(gl, '/kasa/kasa-portrait.png', [0, 0, 0, 0], isDisposed, () => {
        baseReady = true
      }),
      mid: loadTexture(gl, '/kasa/plates/mouth-mid.png', [0, 0, 0, 0], isDisposed),
      ah: loadTexture(gl, '/kasa/plates/mouth-ah.png', [0, 0, 0, 0], isDisposed),
      oh: loadTexture(gl, '/kasa/plates/mouth-oh.png', [0, 0, 0, 0], isDisposed),
      ee: loadTexture(gl, '/kasa/plates/mouth-ee.png', [0, 0, 0, 0], isDisposed),
      fv: loadTexture(gl, '/kasa/plates/mouth-fv.png', [0, 0, 0, 0], isDisposed),
      blink: loadTexture(gl, '/kasa/plates/expr-blink.png', [0, 0, 0, 0], isDisposed),
    }

    const u = {
      uPortrait: gl.getUniformLocation(program, 'uPortrait'),
      uMouthMid: gl.getUniformLocation(program, 'uMouthMid'),
      uMouthAh: gl.getUniformLocation(program, 'uMouthAh'),
      uMouthOh: gl.getUniformLocation(program, 'uMouthOh'),
      uMouthEe: gl.getUniformLocation(program, 'uMouthEe'),
      uMouthFv: gl.getUniformLocation(program, 'uMouthFv'),
      uExprBlink: gl.getUniformLocation(program, 'uExprBlink'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uDarkMode: gl.getUniformLocation(program, 'uDarkMode'),
      uBreath: gl.getUniformLocation(program, 'uBreath'),
      uHeadYaw: gl.getUniformLocation(program, 'uHeadYaw'),
      uHeadPitch: gl.getUniformLocation(program, 'uHeadPitch'),
      uHeadRoll: gl.getUniformLocation(program, 'uHeadRoll'),
      uHeadTx: gl.getUniformLocation(program, 'uHeadTx'),
      uHeadTy: gl.getUniformLocation(program, 'uHeadTy'),
      uBrowRaise: gl.getUniformLocation(program, 'uBrowRaise'),
      uBrowAsym: gl.getUniformLocation(program, 'uBrowAsym'),
      uFromPose: gl.getUniformLocation(program, 'uFromPose'),
      uToPose: gl.getUniformLocation(program, 'uToPose'),
      uMorphT: gl.getUniformLocation(program, 'uMorphT'),
      uBlink: gl.getUniformLocation(program, 'uBlink'),
      uSpeakingGlow: gl.getUniformLocation(program, 'uSpeakingGlow'),
      uListeningGlow: gl.getUniformLocation(program, 'uListeningGlow'),
    }

    let fromPose: MouthPoseId = 0
    let toPose: MouthPoseId = 0
    let queuedPose: MouthPoseId | null = null
    let morphT = 1.0
    let holdTimer = 0
    const TRANSITION_SEC = 0.048
    const MIN_HOLD_SEC = 0.064

    const startStep = (nextPose: MouthPoseId) => {
      if (nextPose === toPose) return
      if ((toPose === 0 && nextPose === 2) || (toPose === 2 && nextPose === 0)) {
        fromPose = toPose
        toPose = 1
        queuedPose = nextPose
        morphT = 0
        holdTimer = 0
        return
      }
      fromPose = toPose
      toPose = nextPose
      queuedPose = null
      morphT = 0
      holdTimer = 0
    }

    const motionEngine = new KasaMotionEngine()
    let speakingGlow = 0
    let listeningGlow = 0
    let darkBlend = document.documentElement.classList.contains('dark') ? 1 : 0
    let rafId = 0
    let lastTs = performance.now()

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, canvas.width, canvas.height)

      const {
        callState: state,
        mood: currentMood,
        getViseme: sampleVis,
        getSpeechLevel: sampleAmp,
      } = propsRef.current

      const speechAmp = sampleAmp()
      const isSpeaking = state === 'speaking'
      const vis = isSpeaking ? sampleVis() : CLOSED_VISEME

      if (morphT < 1) {
        morphT = Math.min(1, morphT + dt / TRANSITION_SEC)
        if (morphT >= 1) {
          fromPose = toPose
          if (queuedPose !== null) {
            const next = queuedPose
            queuedPose = null
            fromPose = toPose
            toPose = next
            morphT = 0
          }
        }
      } else {
        holdTimer += dt
        const desiredPose: MouthPoseId = isSpeaking ? vis.pose : 0
        const canSwitch = desiredPose === 0 || holdTimer >= MIN_HOLD_SEC
        if (desiredPose !== toPose && canSwitch) {
          startStep(desiredPose)
        }
      }

      const motion = motionEngine.step({
        dt,
        callState: state,
        mood: currentMood,
        speechAmp,
      })

      const targetDark = document.documentElement.classList.contains('dark') ? 1 : 0
      darkBlend = damp(darkBlend, targetDark, 6, dt)
      speakingGlow = damp(speakingGlow, isSpeaking ? 0.55 + speechAmp * 0.45 : 0, 3.5, dt)
      listeningGlow = damp(listeningGlow, state === 'listening' ? 0.7 : 0, 4, dt)

      gl.useProgram(program)
      gl.bindVertexArray(vao)

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, loaded.base.tex); gl.uniform1i(u.uPortrait, 0)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, loaded.mid.tex); gl.uniform1i(u.uMouthMid, 1)
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, loaded.ah.tex); gl.uniform1i(u.uMouthAh, 2)
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, loaded.oh.tex); gl.uniform1i(u.uMouthOh, 3)
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, loaded.ee.tex); gl.uniform1i(u.uMouthEe, 4)
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, loaded.fv.tex); gl.uniform1i(u.uMouthFv, 5)
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, loaded.blink.tex); gl.uniform1i(u.uExprBlink, 6)

      gl.uniform2f(u.uResolution, canvas.width, canvas.height)
      gl.uniform1f(u.uDarkMode, darkBlend)
      gl.uniform1f(u.uBreath, motion.breath)
      gl.uniform1f(u.uHeadYaw, motion.yaw)
      gl.uniform1f(u.uHeadPitch, motion.pitch)
      gl.uniform1f(u.uHeadRoll, motion.roll)
      gl.uniform1f(u.uHeadTx, motion.tx)
      gl.uniform1f(u.uHeadTy, motion.ty)
      gl.uniform1f(u.uBrowRaise, motion.browRaise)
      gl.uniform1f(u.uBrowAsym, motion.browAsym)
      gl.uniform1i(u.uFromPose, fromPose)
      gl.uniform1i(u.uToPose, toPose)
      gl.uniform1f(u.uMorphT, morphT)
      gl.uniform1f(u.uBlink, motion.blink)
      gl.uniform1f(u.uSpeakingGlow, baseReady ? speakingGlow : 0)
      gl.uniform1f(u.uListeningGlow, baseReady ? listeningGlow : 0)

      gl.drawArrays(gl.TRIANGLES, 0, 6)
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      Object.values(loaded).forEach(({ tex, img }) => {
        img.onload = null
        gl.deleteTexture(tex)
      })
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [])

  if (fallbackMode) {
    return (
      <img
        src="/kasa/kasa-portrait.png"
        alt="Kasa — KiruLabs AI Assistant"
        className={`h-full w-full object-contain object-bottom ${className}`}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label="Kasa — KiruLabs AI Assistant"
      className={`block h-full w-full ${className}`}
    />
  )
}
