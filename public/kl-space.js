/*
 * KiruLabs space scene and warp page transition.
 * Shared by the Blood home page (/) and the Next.js pages. Plain JS, no dependencies.
 *
 * Layers (both fixed, behind all content, class .kl-bg):
 *   #kl-nebula  WebGL smoky nebula (domain-warped fractal noise), one colour "world" per page.
 *   #kl-space   2D canvas: drifting, twinkling stars and glowing embers.
 *   #kl-portal  the warp: a dark cover plus a star-streak canvas above the page.
 *
 * Motion (the warp timeline is in COVER_MS, NAV_MS, CRUISE_MS and BRAKE_MS):
 *   - Clicking an internal link: stars speed up into streaks, the header and hero fade out,
 *     the cover closes with "Warp → <destination>" at the bottom, then the next page loads.
 *   - The next page shows the same streaks on the same clock (the tap time is handed over in
 *     sessionStorage), then the stars brake while the cover opens and the page builds in.
 *   - First visit in a tab: a short warp into the site.
 *   - A tiny inline head snippet (app/layout.tsx and the Blood site head) covers the page
 *     before first paint when a warp is arriving, so there is no flash.
 *   - prefers-reduced-motion: still scene, no intro, no warp.
 */
(function () {
  'use strict'
  if (window.__klSpace) return
  window.__klSpace = 1

  var doc = document
  var root = doc.documentElement
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  var PORTAL_KEY = 'kl-portal'
  var SEEN_KEY = 'kl-seen'
  // Warp timeline (ms from the tap): the cover closes by COVER_MS, the next page is
  // requested at NAV_MS, and it opens no sooner than CRUISE_MS, braking for BRAKE_MS.
  var COVER_MS = 960
  var NAV_MS = 1040
  var CRUISE_MS = 1480
  var BRAKE_MS = 1250
  var MIN_CRUISE_MS = 260 // arriving stars stay at full speed at least this long

  // ── Page worlds: main cloud colour, secondary wisps, cool tint ─────────────
  var WORLDS = {
    home: [[1.0, 0.5, 0.2], [1.0, 0.33, 0.6], [0.3, 0.85, 0.8]],
    work: [[0.95, 0.28, 0.62], [1.0, 0.55, 0.22], [0.45, 0.35, 1.0]],
    about: [[0.2, 0.72, 0.78], [1.0, 0.74, 0.35], [0.5, 0.36, 0.95]],
    security: [[0.92, 0.2, 0.28], [1.0, 0.5, 0.2], [0.3, 0.8, 0.85]],
    start: [[0.55, 0.36, 1.0], [1.0, 0.36, 0.62], [0.3, 0.85, 0.8]],
  }
  function worldFor(path) {
    if (path.indexOf('/ideas') === 0) return 'work'
    if (path.indexOf('/about') === 0) return 'about'
    if (path.indexOf('/security') === 0) return 'security'
    if (path.indexOf('/get-started') === 0) return 'start'
    return 'home'
  }
  var here = worldFor(window.location.pathname)

  // ── Styles ──────────────────────────────────────────────────────────────
  // Fonts from whichever page we are on: Next.js sets --font-*, the Blood home sets the short names.
  var DISPLAY = 'var(--font-display,var(--display,Anton)),Impact,"Arial Narrow",sans-serif'
  var BODY = 'var(--font-body,var(--body,"DM Sans")),system-ui,sans-serif'
  var MONO = 'var(--font-code,var(--mono,"DM Mono")),ui-monospace,monospace'
  var css = doc.createElement('style')
  css.textContent =
    '.kl-bg{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block}' +
    'html.kl-space body::before{display:none}' +
    'html.kl-space body{background:#05061a}' +
    // Warp portal: a dark cover and a star-streak field over the page. Leaving, the stars
    // speed up, the hero fades out, then the cover closes and the next page loads. Arriving,
    // the same stars keep flying on the same clock, then brake while the cover opens.
    '#kl-portal{position:fixed;inset:0;z-index:96;visibility:hidden;pointer-events:none;overflow:hidden;contain:strict}' +
    '#kl-portal.on,html.kl-arriving #kl-portal{visibility:visible}' +
    '#kl-portal.on{pointer-events:auto}' +
    '#kl-portal::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#44184a 0%,#26143f 9%,#10102e 30%,#05061a 73%);opacity:0;transition:opacity ' + BRAKE_MS + 'ms cubic-bezier(.42,0,.46,1)}' +
    '#kl-portal.on::before{opacity:1;transition:opacity ' + (COVER_MS - 440) + 'ms cubic-bezier(.33,0,.67,1) 440ms}' +
    '#kl-portal canvas{position:absolute;inset:0;display:block;width:100%;height:100%;opacity:0;transition:opacity ' + Math.round(BRAKE_MS * 0.8) + 'ms cubic-bezier(.35,0,.4,1)}' +
    '#kl-portal.on canvas{opacity:1;transition:opacity 325ms cubic-bezier(.33,0,.67,1)}' +
    'html.kl-arriving #kl-portal canvas{opacity:1;transition:none}' +
    '#kl-portal.instant::before,#kl-portal.instant canvas,#kl-portal.instant .kl-ptxt{transition:none}' +
    '.kl-ptxt{position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);font:500 12px/1 ' + MONO + ';letter-spacing:.34em;text-transform:uppercase;color:#e4e7ff;white-space:nowrap;opacity:0;transition:opacity .2s}' +
    '.kl-ptxt i{font-style:normal;color:#ff5fa2}' +
    '#kl-portal.on .kl-ptxt{opacity:1;transition:opacity .21s .5s}' +
    '.kl-ptxt:empty{display:none}' +
    // Leaving: the header and hero fade out quickly; once covered, the page is hidden.
        'html.kl-leaving :is(.top,.kl-top,.scene__sky>*,.scene__base>*,.orbit-panel,.kl-crumb,.kl-hero>*,.kl-world){opacity:0!important;transition:opacity 180ms ease-in 160ms!important}' +
    'html.kl-covered body>*:not(#kl-portal):not(.kl-bg){visibility:hidden!important}' +
    // Menu button (both headers) and the full-screen menu.
    '.kl-menu-btn{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;padding:0;border:1px solid rgba(238,240,255,.3);border-radius:3px;background:rgba(5,6,26,.45);color:#eef0ff;cursor:pointer;transition:border-color .15s ease}' +
    '.kl-menu-btn:hover{border-color:#ff5fa2}' +
    '.kl-menu-btn__icon{display:block;width:20px;height:2px;background:currentColor;box-shadow:0 -6px 0 currentColor,0 6px 0 currentColor}' +
    'html.kl-menu-open{overflow:hidden}' +
    '.kl-menu{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;padding:16px 18px calc(22px + env(safe-area-inset-bottom));background:rgba(5,6,26,.97);overflow-y:auto;overscroll-behavior:contain;opacity:0;visibility:hidden;transition:opacity .35s ease,visibility 0s linear .35s}' +
    '.kl-menu.is-open{opacity:1;visibility:visible;transition:opacity .35s ease}' +
    '.kl-menu__top,.kl-menu__list,.kl-menu__foot{width:100%;max-width:1120px;margin-left:auto;margin-right:auto}' +
    '.kl-menu__top{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:46px}' +
    '.kl-menu__brand{display:inline-flex;align-items:center;gap:10px;color:#eef0ff;text-decoration:none;font:300 13px/1 ' + BODY + ';letter-spacing:.35em}' +
    '.kl-menu__brand img{width:28px;height:28px;object-fit:contain;filter:invert(1)}' +
    '.kl-menu__close{width:46px;height:46px;padding:0;border-radius:50%;border:1px solid rgba(238,240,255,.4);background:transparent;color:#eef0ff;font:300 24px/1 ' + BODY + ';cursor:pointer;transition:border-color .15s ease,transform .3s ease}' +
    '.kl-menu__close:hover{border-color:#ff5fa2;transform:rotate(90deg)}' +
    '.kl-menu__list{list-style:none;margin-top:26px;margin-bottom:0;padding:0}' +
    '.kl-menu__row{display:flex;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid rgba(163,170,219,.22);color:#eef0ff;text-decoration:none;opacity:0;transform:translateX(44px);transition:opacity .45s ease,transform .6s cubic-bezier(.2,.75,.2,1),color .15s ease}' +
    '.kl-menu.is-open .kl-menu__row{opacity:1;transform:none}' +
    '.kl-menu__orb{position:relative;flex:none;width:44px;height:44px}' +
    '.kl-menu__orb canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}' +
    '.kl-menu__orb--home{border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff3c4,#ffc15e 30%,#ff8a3d 62%,#c0296a);box-shadow:0 0 22px rgba(255,138,61,.6);transform:scale(.72)}' +
    '.kl-menu__name{flex:1;min-width:0;font:400 clamp(2.5rem,11vw,4.6rem)/1 ' + DISPLAY + ';letter-spacing:.01em;text-transform:uppercase}' +
    '.kl-menu__num{display:flex;align-items:center;gap:10px;font:400 12px/1 ' + MONO + ';letter-spacing:.12em;color:#ff5fa2}' +
    '.kl-menu__num::before{content:"";width:34px;height:1px;background:rgba(238,240,255,.35)}' +
    '.kl-menu__row:hover,.kl-menu__row:focus-visible,.kl-menu__row[aria-current]{color:#ffc15e}' +
    '.kl-menu__foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-top:auto;padding-top:28px}' +
    '.kl-menu__cta{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 22px;border:1px solid #ff5fa2;border-radius:3px;color:#eef0ff;text-decoration:none;font:500 13px/1 ' + MONO + ';letter-spacing:.14em;text-transform:uppercase;transition:background .15s ease}' +
    '.kl-menu__cta:hover{background:rgba(255,95,162,.16)}' +
    '.kl-menu__mail{padding:8px 0;color:#a3aadb;font:400 12px/1.4 ' + MONO + ';text-decoration:none}' +
    '.kl-menu__mail:hover{color:#eef0ff}' +
    '@media (prefers-reduced-motion: reduce){.kl-menu,.kl-menu__row{transition:none!important}}' +
    '.kl-world{position:absolute;left:0;top:0;width:100%;overflow:hidden;z-index:-1;pointer-events:none}' +
    '.kl-world canvas{position:absolute;display:block;opacity:.72}' +
    '.kl-world.kl-zoom canvas{animation:kl-zoom 1.6s cubic-bezier(.2,.75,.2,1) both}' +
    '@keyframes kl-zoom{from{opacity:0;transform:scale(1.5)}to{opacity:.72;transform:none}}' +
    '@media (prefers-reduced-motion: reduce){.kl-world canvas{animation:none!important}}' +
    // Arriving: blocks build up one after another while the cover opens; the glowing
    // phrase comes out of a blur with wide letter spacing.
    '@keyframes kl-build{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}' +
    '@keyframes kl-title-in{from{opacity:0;letter-spacing:.22em;filter:blur(12px) drop-shadow(0 0 18px rgba(255,95,162,0))}60%{opacity:1}to{filter:blur(0) drop-shadow(0 0 18px rgba(255,95,162,.45))}}' +
    'html.kl-enter :is(.kl-top,.top,.kl-hero>*){animation:kl-build .58s cubic-bezier(.2,.8,.2,1) both}' +
    'html.kl-enter .kl-hero>:nth-child(1){animation-delay:.12s}html.kl-enter .kl-hero>:nth-child(2){animation-delay:.2s}' +
    'html.kl-enter .kl-hero>:nth-child(3){animation-delay:.28s}html.kl-enter .kl-hero>:nth-child(4){animation-delay:.36s}' +
    'html.kl-enter .kl-hero>:nth-child(n+5){animation-delay:.44s}' +
    'html.kl-enter :is(.kl-glow,.scene__glow){animation:kl-title-in 1.3s cubic-bezier(.2,.8,.2,1) .1s both}' +
    'html.kl-enter .kl-jump li{animation:kl-build .58s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(.4s + var(--i,0) * 40ms)}' +
    // Home first screen: planets pop in one by one (see popSky), then the bottom block builds line by line.
    '.kl-world{opacity:0;transition:opacity .7s ease}.kl-world.is-live{opacity:1}' +
    'html.kl-enter .scene__base>*{animation:kl-build .58s cubic-bezier(.2,.8,.2,1) both}' +
    'html.kl-enter .scene__base>:nth-child(1){animation-delay:.2s}html.kl-enter .scene__base>:nth-child(2){animation-delay:.28s}' +
    'html.kl-enter .scene__base>:nth-child(3){animation-delay:.36s}html.kl-enter .scene__base>:nth-child(4){animation-delay:.44s}' +
    'html.kl-enter .scene__base>:nth-child(n+5){animation-delay:.52s}'
  doc.head.appendChild(css)

  // The portal boots first so arriving stars show while the rest of the scene builds.
  // ── Warp portal ─────────────────────────────────────────────────────────
  // Star streaks fly out of the centre. Their positions depend only on the time since the
  // tap (shared between pages through sessionStorage), so the page that opens shows the
  // very same stars the old page was drawing, still at full speed, and then brakes.
  var ACCEL = 0.96, IDLE = 0.03, CRUISE = 0.95
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
  function smooth(x) { return x * x * (3 - 2 * x) }
  // Distance covered while speeding up (integral of smoothstep) and while braking
  // (integral of (1-v)^3 (1+3v)); both keep the motion continuous frame to frame.
  function accelArea(u) { return u * u * u * (1 - 0.5 * u) }
  function brakeArea(v) { return v * (1 - v * v * (2 - v * (2 - 0.6 * v))) }
  var TINTS = [[238, 240, 255], [196, 202, 255], [255, 95, 162], [255, 193, 94], [91, 231, 212]]

  function makePlates() {
    var PW = 240, PH = 40
    return TINTS.map(function (c) {
      var t = doc.createElement('canvas')
      t.width = PW
      t.height = PH
      var g = t.getContext('2d'), img = g.createImageData(PW, PH), d = img.data
      for (var x = 0; x < PW; x++) {
        var u = (x + 0.5) / PW
        // Brightest a little past the middle, soft at both ends; a wider glow around it.
        var dd = (u - 0.6) / (u < 0.6 ? 0.55 : 0.36)
        var along = Math.exp(-2.2 * dd * dd) * smooth(clamp01(u * 8)) * smooth(clamp01((1 - u) * 7))
        var halo = Math.exp(-9 * (u - 0.56) * (u - 0.56)) * smooth(clamp01(u * 6)) * smooth(clamp01((1 - u) * 6))
        for (var y = 0; y < PH; y++) {
          var v = (y + 0.5) / PH - 0.5, q = (v / (0.8 + 0.32 * u)) * (v / (0.8 + 0.32 * u))
          var core = along * Math.exp(-330 * q)
          var soft = halo * (0.24 * Math.exp(-42 * q) + 0.07 * Math.exp(-14 * q))
          var i = (y * PW + x) * 4
          for (var k = 0; k < 3; k++) d[i + k] = c[k] + (255 - c[k]) * 0.65 * core
          d[i + 3] = 255 * Math.min(1, 0.85 * core + soft)
        }
      }
      g.putImageData(img, 0, 0)
      return t
    })
  }

  function WarpField(canvas) {
    var g = canvas.getContext('2d')
    var plates = null, field = [], w = 1, h = 1, pr = 1
    var startedAt = 0, brakeAt = null, d0 = 0, raf2 = 0, on = false, brakeS = BRAKE_MS / 1000
    var speedRun = IDLE, speed = IDLE, dist = 0, bt = 0, light = 1
    function seeded(seed) {
      return function () {
        seed = (seed + 0x6d2b79f5) | 0
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
      }
    }
    // Four depth layers: far ones stay as fine points, the nearest streak past the camera.
    // A few extra "pass" stars fly by close to the centre at top speed.
    var BIAS = [5, 1.3, 0.28, 0], SHARE = [310, 150, 100, 54], EXPO = [0.006, 0.045, 0.13, 0.24]
    var SIZE = [1.25, 1.15, 1.45, 1.8], FLUX = [0.55, 0.6, 0.75, 0.92]
    var pass = []
    function pickTint(roll) { return roll < 0.34 ? 0 : roll < 0.56 ? 1 : roll < 0.78 ? 2 : roll < 0.9 ? 3 : 4 }
    function build() {
      var rand = seeded(20260417)
      var density = Math.max(0.45, Math.min(1, Math.sqrt(w * h) / 1280))
      var scale = Math.max(0.65, Math.min(1, Math.sqrt((w * h) / 1540000)))
      field = []
      for (var k = 0; k < 4; k++) {
        var n = Math.ceil(SHARE[k] * density)
        for (var i = 0; i < n; i++) {
          var a = rand() * Math.PI * 2
          var r = (k === 0 && i % 3 === 0 ? 0.5 * Math.pow(rand(), 1.1) : 1.36 * Math.pow(rand(), 0.68)) * (1 + BIAS[k] / 1.65)
          var lum = Math.pow(rand(), 1.8)
          field.push({
            ux: Math.cos(a), uy: Math.sin(a), r: r, ph: rand(), far: 1.65 + BIAS[k], near: k === 3,
            tint: pickTint(rand()),
            size: SIZE[k] * (0.82 + 0.45 * lum) * scale,
            flux: FLUX[k] * (0.51 + 0.65 * lum),
            exp: EXPO[k] * (0.8 + 0.4 * rand()),
            fin: k === 0 ? 5 : 7, fout: k === 0 ? 5 : 14,
          })
        }
      }
      pass = []
      var np = Math.ceil(162 * density)
      for (var j = 0; j < np; j++) {
        var ang = Math.PI * 2 * (j * 0.618033989 + 0.009 * rand())
        var lm = rand() * rand()
        pass.push({
          ux: Math.cos(ang), uy: Math.sin(ang), r: 0.055 + 0.32 * Math.pow(rand(), 1.25), ph: rand(),
          tint: pickTint(rand() * 0.92), size: scale * (0.64 + 1.74 * lm),
          exp: 0.13 + 0.29 * rand(), flux: 0.23 + 0.65 * lm,
        })
      }
    }
    function resize() {
      w = canvas.clientWidth || window.innerWidth
      h = canvas.clientHeight || window.innerHeight
      pr = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(1900000 / (w * h)))
      canvas.width = Math.round(w * pr)
      canvas.height = Math.round(h * pr)
      build()
    }
    function sample(now) {
      var run = Math.max(0, (Math.min(brakeAt === null ? now : brakeAt, now) - startedAt) / 1000)
      var u = clamp01(run / ACCEL)
      speedRun = IDLE + (CRUISE - IDLE) * smooth(u)
      dist = d0 + IDLE * run + (CRUISE - IDLE) * (ACCEL * accelArea(u) + Math.max(0, run - ACCEL))
      bt = brakeAt === null ? 0 : Math.max(0, (now - brakeAt) / 1000)
      speed = speedRun
      if (bt) {
        var v = clamp01(bt / brakeS)
        speed = speedRun * Math.pow(1 - v, 3) * (1 + 3 * v)
        dist += speedRun * brakeS * brakeArea(v)
      }
      light = bt ? 1 - smooth(clamp01(bt / (brakeS * 0.8))) : 1
    }
    function streak(s, start, len, th, alpha, tint) {
      if (alpha < 0.004) return
      g.globalAlpha = Math.min(1, alpha)
      g.setTransform(s.ux * pr, s.uy * pr, -s.uy * pr, s.ux * pr, (w / 2) * pr, (h / 2) * pr)
      g.drawImage(plates[tint], start, -th / 2, len, th)
    }
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, canvas.width, canvas.height)
      if (light <= 0.001) return
      g.globalCompositeOperation = 'lighter'
      var K = Math.sqrt(w * h) / 2, lx = w / 2 + 16, ly = h / 2 + 16
      var level = smooth(clamp01((speed / CRUISE - 0.12) / 0.88))
      for (var i = 0; i < field.length; i++) {
        var s = field[i]
        var f = (s.ph + dist) % 1
        var z = s.far - 1.61 * f
        var dz = Math.min(f * 1.61, speed * s.exp * (s.far < 3 ? 1.66 : 1))
        var x = s.ux * s.r * K, y = s.uy * s.r * K
        if (Math.abs(x) > lx * (z + dz) || Math.abs(y) > ly * (z + dz)) continue
        var rr = s.r * K, headR = rr / z, tailR = rr / (z + dz), len = headR - tailR
        var close = clamp01(1.44 - z), blur = clamp01(len / (0.34 * Math.max(lx, ly)))
        var size = s.size * (0.83 + 0.45 * close + 0.66 * blur * blur)
        var gain = s.far < 3 ? level : 0
        var th = size * 10 * (1 - 0.17 * level + 0.18 * gain)
        var wd = Math.sqrt(len * len + size * size * 8.6)
        var fade = smooth(clamp01(f * s.fin)) * smooth(clamp01((1 - f) * s.fout))
        var a = s.flux * fade * (0.92 + 0.19 * close) * (1 - 0.29 * blur) * (1 + 0.25 * gain)
        streak(s, headR - 0.61 * wd - 0.39 * len, wd, th, a * light, s.tint === 4 && s.ph < 0.27 ? 0 : s.tint)
      }
      if (level > 0) {
        var cx2 = w / 2, cy2 = h / 2
        for (var j = 0; j < pass.length; j++) {
          var p = pass[j]
          var q = (p.ph + 2 * dist) % 1
          if (q === 0) continue
          var za = 1.04 - q, zb = za + Math.min(q, speed * p.exp)
          var z1 = Math.sqrt(za * za + 0.009), z2 = Math.sqrt(zb * zb + 0.009)
          var px = p.ux * p.r * cx2, py = p.uy * p.r * cy2, pr2 = Math.hypot(px, py)
          if (Math.abs(px) > (cx2 + 32) * z2 || Math.abs(py) > (cy2 + 32) * z2) continue
          var tl = pr2 / z2, hd = pr2 / z1, ln = hd - tl
          var edge = clamp01(ln / (0.76 * Math.max(cx2, cy2)))
          var focus = smooth(clamp01((q - 0.27) / 0.69))
          var wt = level * p.flux * smooth(clamp01(q * 3.6)) * smooth(clamp01((1 - q) * 5.5)) * light
          var hh = (0.57 + focus * 0.85 + edge * 1.25) * p.size * 7.5
          if (p.flux > 0.61) streak(p, tl - ln * 0.1, ln * 1.18, hh * 5.4, wt * (0.075 + 0.105 * focus), 2)
          streak(p, tl, ln, hh, wt * (0.55 + 0.45 * focus) * (1 - 0.5 * edge), p.tint)
        }
      }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
    function paint() {
      raf2 = 0
      if (!on) return
      sample(Date.now())
      draw()
      if (light > 0.001) raf2 = requestAnimationFrame(paint)
    }
    return {
      start: function (at) {
        if (!plates) plates = makePlates()
        resize()
        startedAt = at
        brakeAt = null
        // The start position comes from the tap time alone, so both pages agree.
        d0 = ((at / 1000) * CRUISE) % 1
        on = true
        if (raf2) cancelAnimationFrame(raf2)
        paint()
      },
      brake: function (at, ms) { brakeS = (ms || BRAKE_MS) / 1000; brakeAt = at; if (!raf2 && on) paint() },
      resize: function () { if (on) { resize(); if (!raf2) { sample(Date.now()); draw() } } },
      frameAt: function (at, now) { if (!plates) plates = makePlates(); resize(); startedAt = at; brakeAt = null; d0 = ((at / 1000) * CRUISE) % 1; on = false; sample(now); draw() },
      freeze: function () { on = false; if (raf2) cancelAnimationFrame(raf2); raf2 = 0 },
      stop: function () { on = false; if (raf2) cancelAnimationFrame(raf2); raf2 = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height) },
    }
  }

  var portal = doc.createElement('div')
  portal.id = 'kl-portal'
  portal.setAttribute('aria-hidden', 'true')
  portal.innerHTML = '<canvas></canvas><span class="kl-ptxt"></span>'
  doc.body.appendChild(portal)
  var warpField = WarpField(portal.querySelector('canvas'))
  var ptxt = portal.querySelector('.kl-ptxt')
  function setCaption(text) {
    ptxt.innerHTML = text ? '<i>Warp \u2192</i> ' + text : ''
  }
  window.addEventListener('resize', function () { warpField.resize() })

  // Test hook for previews: klSpaceWarp(ms) freezes the warp as it looks ms after a tap.
  window.klSpaceWarp = function (ms, text) {
    setCaption(text === undefined ? 'What we shipped' : text)
    portal.classList.add('on', 'instant')
    var now = Date.now()
    warpField.frameAt(now - (ms || 1200), now)
  }

  var CAPTIONS = { home: 'KiruLabs', work: 'What we shipped', about: 'The team', security: 'Audits and hardening', start: 'Tell us your idea' }
  function captionFor(u, a) {
    var t = a && a.getAttribute('data-warp-title')
    return t || CAPTIONS[worldFor(u.pathname)]
  }

  // ── Boot: arrive by warp, first-visit warp, or calm ─────────────────────
  var hand = null, firstVisit = false
  try {
    var raw = sessionStorage.getItem(PORTAL_KEY)
    sessionStorage.removeItem(PORTAL_KEY)
    if (raw) {
      var o = JSON.parse(raw), age = Date.now() - o.t
      if (o.to === window.location.pathname && age >= 0 && age < 8000 && o.s <= o.t) hand = o
    }
    firstVisit = !sessionStorage.getItem(SEEN_KEY)
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch (_) {}

  // The planets grow in with the separate `scale` and `opacity` properties, added on top of their
  // own bob/drift animation. (Swapping their `animation` for a pop and back made each one jump
  // a few pixels when the entrance ended.)
  function popSky() {
    var sky = doc.querySelector('.scene__sky')
    if (!sky || !sky.animate) return
    for (var i = 0; i < sky.children.length; i++) {
      var el = sky.children[i]
      try {
        el.animate([{ opacity: 0, scale: '0.35' }, { opacity: getComputedStyle(el).opacity, scale: '1' }],
          { duration: 1100, delay: Math.min(i, 4) * 100, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })
      } catch (_) {}
    }
  }

  function arrive(at, text) {
    setCaption(text)
    portal.classList.add('on', 'instant')
    warpField.start(at)
    var shownAt = Date.now(), done = false
    function uncover() {
      if (done) return
      done = true
      warpField.brake(Date.now())
      portal.classList.remove('instant')
      void portal.offsetWidth
      root.classList.add('kl-arriving', 'kl-enter')
      popSky()
      portal.classList.remove('on')
      root.classList.remove('kl-arrive')
      if (world) world.el.classList.add('kl-zoom')
      setTimeout(function () {
        warpField.stop()
        root.classList.remove('kl-arriving')
      }, BRAKE_MS)
      setTimeout(function () { root.classList.remove('kl-enter') }, BRAKE_MS + 900)
    }
    // Loading time counts as part of the cruise; never hold a ready page for long.
    var ready = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()
    var safety = setTimeout(uncover, 3200)
    ready.then(function () {
      var wait = Math.max(MIN_CRUISE_MS - (Date.now() - shownAt), at + CRUISE_MS - Date.now(), 0)
      setTimeout(function () { clearTimeout(safety); requestAnimationFrame(uncover) }, wait)
    }, uncover)
  }

  if (!reduce.matches && hand) {
    arrive(hand.s, hand.c)
  } else if (!reduce.matches && firstVisit) {
    // First visit: a short cruise into the site, then the same braking reveal.
    arrive(Date.now() - CRUISE_MS + 520, CAPTIONS[here])
  } else {
    root.classList.remove('kl-arrive')
  }

  // ── Canvases ────────────────────────────────────────────────────────────
  var neb = makeNebula()
  var cv = doc.createElement('canvas')
  cv.id = 'kl-space'
  cv.className = 'kl-bg'
  cv.setAttribute('aria-hidden', 'true')
  if (neb) doc.body.insertBefore(neb.canvas, doc.body.firstChild)
  doc.body.insertBefore(cv, neb ? neb.canvas.nextSibling : doc.body.firstChild)
  root.classList.add('kl-space')
  var ctx = cv.getContext('2d', { alpha: !!neb })

  var STAR_COLORS = ['238,240,255', '238,240,255', '238,240,255', '222,226,255', '255,193,94', '91,231,212', '255,138,61']
  var W = 0, H = 0, DPR = 1, F = 1, SX = 1, SY = 1
  var flat = null // 2D fallback nebula when WebGL is missing
  var stars = [], embers = []
  var cx = 0, cy = 0, ox = 0, oy = 0, tox = 0, toy = 0
  var warp = 0, raf = 0, last = 0, leaving = false
  var cloudT = Math.random() * 40, frameNo = 0
  // Camera shared by the sky, the stars and the home orbit: view basis (right, up, forward),
  // tan of half the vertical field of view, and how far the clouds dim. `ext` is set while the
  // home orbit drives it; otherwise a calm default view is used (see defaultCam).
  var cam = { x: 0, y: 0, roll: 0, flow: 0, dim: 0, R: [1, 0, 0], U: [0, 1, 0], F: [0, 0, -1], tan: 0.5, ext: false }
  // The sun sits up and to the left of the home view, so its warm glow reaches the top-left corner.
  var SUN = (function (v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l] })([-0.5, 0.45, -0.74])
  var skyStars = []
  function setCam(yaw, pitch) {
    var cp = Math.cos(pitch), F = [Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]
    var R = [-F[2], 0, F[0]], rl = Math.sqrt(R[0] * R[0] + R[2] * R[2]) || 1
    R[0] /= rl; R[2] /= rl
    cam.F = F
    cam.R = R
    cam.U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]]
  }
  // Other pages (and home without the orbit): the sky drifts very slowly and tilts with scroll.
  function defaultCam(now) {
    var sc = Math.min(window.scrollY || 0, 6000)
    setCam(-0.05 + cloudT * 0.0015 + ox / Math.max(W, 1) * 0.08, -sc / Math.max(H, 1) * 0.06 - oy / Math.max(H, 1) * 0.06)
    cam.tan = Math.tan((H > W ? 54 : 40) * Math.PI / 360)
  }
  var orbit = null, orbitHook = null
  var pal = WORLDS[here].map(function (c) { return c.slice() })
  var palFrom = null, palT0 = 0, palDur = 0

  function rnd(a, b) { return a + Math.random() * (b - a) }

  // ── WebGL nebula ────────────────────────────────────────────────────────
  function makeNebula() {
    var c = doc.createElement('canvas')
    c.id = 'kl-nebula'
    c.className = 'kl-bg'
    c.setAttribute('aria-hidden', 'true')
    var gl = null
    try { gl = c.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' }) } catch (_) {}
    if (!gl) return null
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
    var fs = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH',
      'precision highp float;',
      '#else',
      'precision mediump float;',
      '#endif',
      'uniform vec2 uRes;uniform float uT;uniform float uWarp;uniform float uDim;',
      'uniform vec3 uR;uniform vec3 uU;uniform vec3 uF;uniform float uTan;uniform vec3 uSun;',
      'uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;',
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
      'float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
      ' return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),',
      '  mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}',
      'float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}',
      'float fbm3(vec3 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}',
      'void main(){',
      // A real sky around the camera: every pixel looks along its own 3D direction, so the clouds,
      // the galaxy band and the sun turn exactly with the camera (no flat panning).
      ' vec2 sc=(gl_FragCoord.xy-.5*uRes)/(.5*uRes.y);',
      ' float tn=uTan*(1.-uWarp*.45);',
      ' vec3 d=normalize(uF+uR*(sc.x*tn)+uU*(sc.y*tn));',
      ' float t=uT*.004;',
      // Galaxy band: a tilted great circle. Noise is squeezed across it, so the clouds streak along it.
      ' vec3 gN=normalize(vec3(.42,.86,.28));',
      ' float lat=dot(d,gN);',
      ' float band=exp(-lat*lat*7.);',
      ' vec3 q=(d+gN*lat*2.6)*2.1;',
      ' vec3 w=vec3(fbm3(q+t),fbm3(q+vec3(5.2,1.3,2.8)-t),fbm3(q+vec3(2.1,7.7,4.4)+t));',
      ' float f=fbm(q*1.5+w*1.9);',
      ' float wisp=smoothstep(.34,.9,f);',
      // Large soft haze (low frequency) so no part of the sky is flat black.
      ' float haze=fbm3(d*1.3+w*.6);',
      // Muted colours: amber-brown on the sun side, grey-teal away from it (page colours, greyed down).
      ' float c=dot(d,uSun);',
      ' float side=smoothstep(-.6,.8,c);',
      ' vec3 cool=mix(uC,vec3(.55,.56,.58),.72),warm=mix(uA,vec3(.78,.55,.38),.6);',
      ' vec3 cc=mix(cool,warm,side);',
      ' vec3 col=vec3(.02,.023,.03)+cc*haze*.07;',
      ' col+=cc*(wisp*.22+f*f*.12)*(.6+.75*band);',
      ' col+=mix(cc,uB,.25)*.03*band*smoothstep(.3,.8,fbm3(q*4.+w));',
      // The sun's wide warm wash lights the clouds on that side of the sky.
      ' col+=vec3(.9,.55,.32)*exp((c-1.)*1.6)*.08*(.4+1.1*haze);',
      // Dark dust lanes along the band, the way the Milky Way has them, plus loose dark patches.
      ' float dust=smoothstep(.48,.76,fbm3(q*3.2+w*1.3));',
      ' float dk=smoothstep(.36,.66,fbm3(d*2.4+w*.9+vec3(3.1,.7,5.3)));',
      ' col*=(1.-dust*.62*(.35+.65*band))*(1.-dk*.6);',
      ' col=max(col,vec3(.012,.016,.02));',
      // The sun: a hot core, layered amber halos and a faint ray fan.
      ' vec3 sunC=vec3(1.,.54,.24);',
      ' col+=sunC*(exp((c-1.)*4.)*.05+exp((c-1.)*40.)*.09+exp((c-1.)*700.)*.5);',
      ' col+=vec3(1.,.93,.82)*smoothstep(.99955,.9998,c)*1.4;',
      ' if(c>.55){vec3 t1=normalize(cross(uSun,vec3(0.,1.,0.))),t2=cross(uSun,t1);vec3 pp=d-uSun*c;',
      '  float an=atan(dot(pp,t2),dot(pp,t1)),rt=uT*.02;',
      '  float r=.5+.5*sin(an*11.+sin(an*5.+rt)*1.7+rt*.7);r*=.55+.45*sin(an*23.-rt*1.3+sin(an*3.)*2.);',
      '  col+=sunC*pow(r,3.)*smoothstep(.55,.97,c)*(1.-smoothstep(.985,1.,c))*.07;}',
      ' float g=exp(-dot(sc,sc)*1.6);',
      ' col+=mix(uB,vec3(1.,.55,.3),.4)*uWarp*.55*g;',
      ' col*=1.-.22*dot(sc*.6,sc*.6);',
      ' col=mix(col,vec3(.028,.032,.045),uDim);',
      ' col+=(h(gl_FragCoord.xy+uT)-.5)/255.;',
      ' gl_FragColor=vec4(col,1.);',
      '}',
    ].join('\n')
    function sh(type, src) {
      var s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
    }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs)
    if (!v || !f) return null
    var prog = gl.createProgram()
    gl.attachShader(prog, v)
    gl.attachShader(prog, f)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
    gl.useProgram(prog)
    var buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    var loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    var u = {}
    ;['uRes', 'uT', 'uWarp', 'uDim', 'uR', 'uU', 'uF', 'uTan', 'uSun', 'uA', 'uB', 'uC'].forEach(function (k) { u[k] = gl.getUniformLocation(prog, k) })
    return { canvas: c, gl: gl, u: u, lost: false }
  }

  function drawNebula() {
    if (!neb || neb.lost) return
    var gl = neb.gl, u = neb.u
    gl.viewport(0, 0, neb.canvas.width, neb.canvas.height)
    gl.uniform2f(u.uRes, neb.canvas.width, neb.canvas.height)
    gl.uniform1f(u.uT, cloudT)
    gl.uniform1f(u.uWarp, warp)
    gl.uniform1f(u.uDim, cam.dim || 0)
    gl.uniform3fv(u.uR, cam.R)
    gl.uniform3fv(u.uU, cam.U)
    gl.uniform3fv(u.uF, cam.F)
    gl.uniform1f(u.uTan, cam.tan)
    gl.uniform3fv(u.uSun, SUN)
    gl.uniform3fv(u.uA, pal[0])
    gl.uniform3fv(u.uB, pal[1])
    gl.uniform3fv(u.uC, pal[2])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // ── 2D fallback nebula (no WebGL) ───────────────────────────────────────
  function buildFlat() {
    var nw = Math.max(2, Math.round(W * 0.5)), nh = Math.max(2, Math.round(H * 0.5))
    var c = doc.createElement('canvas')
    c.width = nw
    c.height = nh
    var g = c.getContext('2d')
    var m = Math.max(nw, nh)
    g.fillStyle = '#080a24'
    g.fillRect(0, 0, nw, nh)
    function blob(x, y, r, rgb, a) {
      var rg = g.createRadialGradient(x, y, 0, x, y, r)
      rg.addColorStop(0, 'rgba(' + rgb + ',' + a + ')')
      rg.addColorStop(1, 'rgba(' + rgb + ',0)')
      g.fillStyle = rg
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    g.globalCompositeOperation = 'lighter'
    var A = pal[0].map(function (x) { return Math.round(x * 255) }).join(',')
    var B = pal[1].map(function (x) { return Math.round(x * 255) }).join(',')
    blob(nw * 0.85, nh * 0.05, m * 0.6, A, 0.22)
    blob(nw * 0.2, nh * 0.7, m * 0.5, B, 0.12)
    flat = c
  }

  // ── Planets ─────────────────────────────────────────────────────────────
  // Each page is a world. Its surface is generated from seeded noise (the same every visit)
  // in a worker, then wrapped onto a sphere through a per-pixel lookup table and spun.
  var PLANETS = {
    work: { kind: 'gas', seed: 11, tilt: -0.32, spin: 11, atm: [255, 95, 162], ring: [255, 193, 94] },
    about: { kind: 'ocean', seed: 23, tilt: 0.38, spin: 8, atm: [91, 231, 212], clouds: 1, city: [255, 176, 96] },
    security: { kind: 'lava', seed: 37, tilt: 0.18, spin: 6, atm: [255, 70, 50], city: [255, 118, 44] },
    start: { kind: 'ice', seed: 51, tilt: -0.5, spin: 9, atm: [150, 125, 255], ring: [91, 231, 212] },
  }
  var TW = 512, TH = 256
  var RING_BANDS = [[1.34, 0.05, 0.22], [1.44, 0.1, 0.46], [1.56, 0.07, 0.3], [1.66, 0.11, 0.58], [1.8, 0.05, 0.26], [1.9, 0.03, 0.16]]

  // Self-contained (it is also stringified into the worker): no outside variables.
  function genTex(kind, seed, clouds, TW, TH) {
    var perm = new Uint8Array(512), i, j, s = seed
    for (i = 0; i < 256; i++) perm[i] = i
    for (i = 255; i > 0; i--) {
      s = (s * 16807) % 2147483647
      j = s % (i + 1)
      var sw = perm[i]; perm[i] = perm[j]; perm[j] = sw
    }
    for (i = 0; i < 256; i++) perm[i + 256] = perm[i]
    function hs(x, y) { return perm[perm[x & 255] + (y & 255)] / 255 }
    // Value noise that wraps every px cells in x, so the texture is seamless around the planet.
    function nz(x, y, px) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
      var x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
      var a = hs(x0, yi), b = hs(x1, yi), c = hs(x0, yi + 1), d = hs(x1, yi + 1)
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
    }
    function fbm(x, y, px, o) {
      var t = 0, a = 0.5, n = 0
      for (var k = 0; k < o; k++) { t += a * nz(x, y, px); n += a; x *= 2; y *= 2; px *= 2; a *= 0.5 }
      return t / n
    }
    function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    function ramp(st, t, o) {
      if (t <= st[0][0]) { o[0] = st[0][1]; o[1] = st[0][2]; o[2] = st[0][3]; return }
      for (var k = 1; k < st.length; k++) {
        if (t <= st[k][0] || k === st.length - 1) {
          var a = st[k - 1], b = st[k], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))
          o[0] = a[1] + (b[1] - a[1]) * f; o[1] = a[2] + (b[2] - a[2]) * f; o[2] = a[3] + (b[3] - a[3]) * f
          return
        }
      }
    }
    var GAS = [[0, 48, 8, 52], [0.22, 140, 24, 92], [0.42, 240, 80, 150], [0.6, 255, 128, 70], [0.78, 255, 190, 100], [1, 255, 236, 210]]
    var ICE = [[0, 22, 14, 72], [0.3, 66, 44, 182], [0.55, 128, 98, 250], [0.8, 200, 188, 255], [1, 150, 246, 236]]
    var LAND = [[0, 214, 170, 104], [0.35, 186, 122, 64], [0.7, 96, 112, 60], [1, 232, 222, 206]]
    var ROCK = [[0, 12, 5, 12], [0.5, 42, 14, 26], [1, 88, 38, 40]]
    var HOT = [[0, 200, 20, 30], [0.5, 255, 120, 50], [1, 255, 222, 150]]
    var tex = new Uint8ClampedArray(TW * TH * 4), cl = clouds ? new Uint8Array(TW * TH) : null
    // Night lights (glow on the dark side): city lights on land, glowing cracks on lava.
    var em = new Uint8Array(TW * TH)
    var c = [0, 0, 0], g = [0, 0, 0], P = 6
    for (var ty = 0; ty < TH; ty++) {
      var b = (ty + 0.5) / TH, y = b * P * 0.5, pole = Math.sin(b * Math.PI)
      for (var tx = 0; tx < TW; tx++) {
        var x = tx / TW * P, o = (ty * TW + tx) * 4
        if (kind === 'gas' || kind === 'ice') {
          var w = fbm(x, y * 2, P, 4)
          var tb = fbm(x * 2 + w * 3, y * 9, P * 2, 4)
          var v = 0.5 + 0.5 * Math.sin(b * Math.PI * (kind === 'gas' ? 13 : 8) + w * 5 + tb * 2.2)
          ramp(kind === 'gas' ? GAS : ICE, Math.max(0, Math.min(1, v * 0.72 + tb * 0.38 - 0.06)), c)
          if (kind === 'gas') {
            // A big storm.
            var dx = tx / TW - 0.3; dx -= Math.round(dx)
            var dy = b - 0.63, e = dx * dx / 0.0042 + dy * dy / 0.0011
            if (e < 1) {
              var k2 = Math.pow(1 - e, 1.4) * 0.9, sw2 = 0.5 + 0.5 * Math.sin(e * 14 + tb * 6)
              c[0] += (255 - c[0]) * k2; c[1] += (110 + 60 * sw2 - c[1]) * k2; c[2] += (60 - c[2]) * k2
            }
          }
          var pd = 0.7 + 0.3 * pole
          c[0] *= pd; c[1] *= pd; c[2] *= pd
        } else if (kind === 'ocean') {
          var h = fbm(x + fbm(x, y, P, 3) * 0.8, y, P, 6)
          if (h > 0.53) {
            ramp(LAND, (h - 0.53) / 0.22, c)
            // Cities: clustered in regions, streets of fine specks around brighter cores.
            var reg = sm(0.4, 0.6, fbm(x * 1.5 + 3.1, y * 1.5 + 1.7, P * 1.5, 3)) * sm(0.532, 0.55, h)
            var city = sm(0.66, 0.86, nz(x * 40 + 5, y * 40, P * 40)) + sm(0.72, 0.9, nz(x * 20, y * 20 + 3, P * 20)) * 0.3
            em[ty * TW + tx] = Math.min(255, Math.round(reg * city * Math.max(0, 1 - Math.abs(b - 0.5) * 2.2) * 400))
          } else {
            var dd = Math.min(1, (0.53 - h) / 0.16)
            c[0] = 38 - 33 * dd; c[1] = 190 - 152 * dd; c[2] = 182 - 98 * dd
          }
          var ice = Math.abs(b - 0.5) - 0.41 + (fbm(x * 2, y * 2, P * 2, 3) - 0.5) * 0.08
          if (ice > 0) { var ik = Math.min(1, ice * 40); c[0] += (236 - c[0]) * ik; c[1] += (246 - c[1]) * ik; c[2] += (255 - c[2]) * ik }
          if (cl) {
            var cw = fbm(x * 2, y * 2, P * 2, 3)
            var cv = fbm(x * 2 + cw * 2.2, y * 4.5, P * 2, 5)
            cl[ty * TW + tx] = Math.round(sm(0.5, 0.74, cv) * 235 * (0.6 + 0.4 * pole))
          }
        } else {
          // Volcanic: dark rock split by glowing cracks.
          var r = fbm(x, y, P, 6)
          var rg = 1 - Math.abs(2 * fbm(x + 7.3, y + 2.1, P, 5) - 1)
          var glow = Math.pow(rg, 16) * (0.6 + r)
          ramp(ROCK, r, c)
          ramp(HOT, Math.min(1, glow * 1.4), g)
          var gk = Math.min(1, glow * 1.6)
          c[0] += g[0] * gk; c[1] += g[1] * gk; c[2] += g[2] * gk
          em[ty * TW + tx] = Math.round(sm(0.16, 0.75, glow) * 235)
        }
        tex[o] = c[0]; tex[o + 1] = c[1]; tex[o + 2] = c[2]; tex[o + 3] = 255
      }
    }
    return { tex: tex, cl: cl, em: em }
  }

  var texWorker = null, texJobs = {}, texId = 0
  function texLocal(key, cb) {
    var P = PLANETS[key]
    setTimeout(function () { cb(genTex(P.kind, P.seed, !!P.clouds, TW, TH)) }, 30)
  }
  function loadTex(key, cb) {
    var P = PLANETS[key]
    if (texWorker !== false) {
      try {
        if (!texWorker) {
          var src = 'var genTex=' + genTex.toString() +
            ';onmessage=function(e){var d=e.data,r=genTex(d.kind,d.seed,d.clouds,d.TW,d.TH),t=[r.tex.buffer,r.em.buffer];if(r.cl)t.push(r.cl.buffer);postMessage({id:d.id,tex:r.tex,cl:r.cl,em:r.em},t)}'
          texWorker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
          texWorker.onmessage = function (e) {
            var j = texJobs[e.data.id]
            delete texJobs[e.data.id]
            if (j) j.cb(e.data)
          }
          texWorker.onerror = function () {
            texWorker = false
            for (var id in texJobs) texLocal(texJobs[id].key, texJobs[id].cb)
            texJobs = {}
          }
        }
        var id = ++texId
        texJobs[id] = { key: key, cb: cb }
        texWorker.postMessage({ id: id, kind: P.kind, seed: P.seed, clouds: !!P.clouds, TW: TW, TH: TH })
        return
      } catch (_) { texWorker = false }
    }
    texLocal(key, cb)
  }

  // Planets are lit from the side-front by the same sun as the sky: most of the face shows its
  // colours, a soft shadow falls on the far side (with city lights or glowing cracks), and a thin
  // atmosphere ring glows all round, brightest on the sun side. The light follows the sun's
  // direction on screen, so the lit side swings as the camera turns.
  var plDir = [-0.74, -0.67], plLight = [-0.53, -0.48, 0.5]
  function updatePlanetLight(dt) {
    var S = SUN, R = cam.R, U = cam.U
    var sR = S[0] * R[0] + S[1] * R[1] + S[2] * R[2], sU = S[0] * U[0] + S[1] * U[1] + S[2] * U[2]
    var l2 = Math.sqrt(sR * sR + sU * sU)
    if (l2 > 0.04) {
      var a = dt ? Math.min(1, dt / 140) : 1
      plDir[0] += (sR / l2 - plDir[0]) * a
      plDir[1] += (-sU / l2 - plDir[1]) * a
      var pl = Math.sqrt(plDir[0] * plDir[0] + plDir[1] * plDir[1]) || 1
      plDir[0] /= pl; plDir[1] /= pl
    }
    plLight[0] = plDir[0] * 0.72; plLight[1] = plDir[1] * 0.72; plLight[2] = 0.5
  }
  function ss(a, b, x) { var t = (x - a) / (b - a); return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t) }

  function Planet(key, d, pr, light) {
    this.P = PLANETS[key]
    this.fixL = light || null // a fixed light (menu icons); otherwise the sun backlight
    this.roll = 0
    this.cv = doc.createElement('canvas')
    this.cv.setAttribute('aria-hidden', 'true')
    this.g = this.cv.getContext('2d')
    this.sp = doc.createElement('canvas')
    this.hc = doc.createElement('canvas')
    this.rot = Math.random() * TW
    this.rotC = Math.random() * TW
    this.tex = null
    this.cl = null
    this.em = null
    this.last = 0
    this.vis = true
    this.size(d, pr)
  }
  var HALO_R = 1.3
  Planet.prototype.size = function (d, pr) {
    if (this.d === d && this.pr === pr) return
    this.d = d
    this.pr = pr
    var P = this.P, R = Math.max(8, Math.round(d * pr / 2)), S = R * 2, pad = P.ring ? 2.1 : 1.5
    var C = Math.round(S * pad)
    this.cv.style.width = this.cv.style.height = d * pad + 'px'
    if (this.R === R) return
    this.R = R
    this.C = C
    this.cv.width = this.cv.height = C
    this.sp.width = this.sp.height = S
    this.sg = this.sp.getContext('2d')
    // The per-pixel tables depend only on the paint radius, so each radius is built once and kept
    // (the orbit switches a planet between a few radii as it grows and shrinks on screen).
    var lods = this.lods || (this.lods = {}), L = lods[R]
    if (L) {
      for (var key in L) this[key] = L[key]
      this.hc.width = this.hc.height = this.hS
      this.hg = this.hc.getContext('2d')
      this.hl = null
      if (this.tex) this.draw(0)
      return
    }
    this.img = this.sg.createImageData(S, S)
    var ct = Math.cos(P.tilt), st = Math.sin(P.tilt), edge = 1 + 1.5 / R
    var cap = S * S, n = 0
    var pix = new Int32Array(cap), uu = new Float32Array(cap), row = new Int32Array(cap)
    var nx = new Float32Array(cap), ny = new Float32Array(cap), nz = new Float32Array(cap)
    var rim = new Float32Array(cap), al = new Uint8Array(cap)
    for (var py = 0; py < S; py++) {
      for (var px = 0; px < S; px++) {
        var X = (px + 0.5 - R) / R, Y = (py + 0.5 - R) / R, r2 = X * X + Y * Y
        if (r2 > edge * edge) continue
        var rr = Math.sqrt(r2)
        if (rr > 1) { X /= rr; Y /= rr }
        var z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y))
        // Planet frame: x along the ring/axis tilt, y towards the south pole.
        var xp = X * ct + Y * st, yp = -X * st + Y * ct
        var lat = Math.asin(Math.max(-1, Math.min(1, yp)))
        pix[n] = py * S + px
        uu[n] = Math.atan2(xp, z) / 6.2832 * TW
        row[n] = Math.min(TH - 1, Math.max(0, Math.floor((0.5 + lat / Math.PI) * TH))) * TW
        nx[n] = X; ny[n] = Y; nz[n] = z
        rim[n] = Math.pow(1 - z, 3.2)
        al[n] = Math.round(Math.max(0, Math.min(1, (1 - rr) * R + 0.5)) * 255)
        n++
      }
    }
    this.n = n
    this.pix = pix; this.uu = uu; this.row = row; this.nx = nx; this.ny = ny; this.nz = nz; this.rim = rim; this.al = al
    // Halo ring just outside the disc (its brightness depends on the light, see drawHalo).
    var hS = Math.ceil(2 * HALO_R * R) + 2, hm = hS / 2, hn = 0
    this.hc.width = this.hc.height = hS
    this.hg = this.hc.getContext('2d')
    this.himg = this.hg.createImageData(hS, hS)
    var hcap = hS * hS, hpix = new Int32Array(hcap), hx = new Float32Array(hcap), hy = new Float32Array(hcap), hf = new Float32Array(hcap), hu = new Float32Array(hcap)
    for (py = 0; py < hS; py++) {
      for (px = 0; px < hS; px++) {
        X = (px + 0.5 - hm) / R; Y = (py + 0.5 - hm) / R
        rr = Math.sqrt(X * X + Y * Y)
        if (rr < 1 - 1.5 / R || rr >= HALO_R) continue
        var u = Math.max(0, (rr - 1) / (HALO_R - 1))
        hpix[hn] = py * hS + px
        hx[hn] = X / rr; hy[hn] = Y / rr
        hf[hn] = Math.pow(1 - u, 4) * 0.85 + Math.pow(1 - u, 1.6) * 0.22
        hu[hn] = u
        hn++
      }
    }
    this.hn = hn; this.hS = hS
    this.hpix = hpix; this.hx = hx; this.hy = hy; this.hf = hf; this.hu = hu
    lods[R] = { img: this.img, n: n, pix: pix, uu: uu, row: row, nx: nx, ny: ny, nz: nz, rim: rim, al: al, himg: this.himg, hn: hn, hS: hS, hpix: hpix, hx: hx, hy: hy, hf: hf, hu: hu }
    this.hl = null
    if (this.tex) this.draw(0)
  }
  Planet.prototype.drawHalo = function (lx, ly, lz) {
    var P = this.P, A0 = P.atm[0], A1 = P.atm[1], A2 = P.atm[2], out = this.himg.data
    var n = this.hn, hpix = this.hpix, hx = this.hx, hy = this.hy, hf = this.hf, hu = this.hu
    for (var k = 0; k < n; k++) {
      // The halo leans away from the viewer, so a backlight brightens all of it a little.
      var inc = 0.91 * (hx[k] * lx + hy[k] * ly) - 0.42 * lz
      var I = hf[k] * (0.1 + 0.42 * ss(-0.5, 0.6, inc))
      var hot = 0.5 * Math.pow(1 - hu[k], 9) * I * 2
      var o = hpix[k] << 2
      out[o] = A0 + (255 - A0) * hot; out[o + 1] = A1 + (255 - A1) * hot; out[o + 2] = A2 + (255 - A2) * hot
      out[o + 3] = Math.min(255, I * 2.2 * 255)
    }
    this.hg.putImageData(this.himg, 0, 0)
  }
  Planet.prototype.ring = function (side) {
    var c = this.g, R = this.R, m = this.C / 2, P = this.P, lit = this.fixL ? 1 : 0.8
    c.save()
    c.translate(m, m)
    c.rotate(P.tilt)
    c.scale(1, 0.26)
    c.beginPath()
    c.rect(-4 * R, side < 0 ? -40 * R : 0, 8 * R, 40 * R)
    c.clip()
    for (var i = 0; i < RING_BANDS.length; i++) {
      var bd = RING_BANDS[i]
      c.beginPath()
      c.arc(0, 0, R * bd[0], 0, 6.2832)
      c.lineWidth = R * bd[1]
      c.strokeStyle = 'rgba(' + P.ring + ',' + bd[2] * (side < 0 ? 0.7 : 1) * lit + ')'
      c.stroke()
    }
    c.restore()
  }
  Planet.prototype.draw = function (dt) {
    if (!this.tex) return
    var P = this.P, tex = this.tex, cl = this.cl, em = this.em, out = this.img.data
    this.rot = (this.rot + P.spin * dt / 1000) % TW
    this.rotC = (this.rotC + P.spin * 1.5 * dt / 1000) % TW
    var rot = this.rot + TW, rotC = this.rotC + TW
    var A0 = P.atm[0], A1 = P.atm[1], A2 = P.atm[2]
    var CT = P.city || P.atm, C0 = CT[0], C1 = CT[1], C2 = CT[2]
    // Light in this canvas's own frame (the orbit rolls the canvas, so undo the roll).
    var L = this.fixL || plLight, lx = L[0], ly = L[1], lz = L[2]
    if (!this.fixL && this.roll) {
      var cr = Math.cos(this.roll), sr = Math.sin(this.roll)
      var rx = lx * cr + ly * sr
      ly = -lx * sr + ly * cr
      lx = rx
    }
    var ll = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1
    lx /= ll; ly /= ll; lz /= ll
    var hl = this.hl
    if (!hl || Math.abs(hl[0] - lx) + Math.abs(hl[1] - ly) + Math.abs(hl[2] - lz) > 0.01) {
      this.drawHalo(lx, ly, lz)
      this.hl = [lx, ly, lz]
    }
    var n = this.n, pix = this.pix, uu = this.uu, row = this.row, nx = this.nx, ny = this.ny, nz = this.nz, rim = this.rim, al = this.al
    var sc = 0.05 / 255
    for (var k = 0; k < n; k++) {
      var ti = (uu[k] + rot) | 0
      if (ti >= TW) { ti -= TW; if (ti >= TW) ti -= TW }
      var t4 = (row[k] + ti) << 2, z = nz[k]
      var nl = nx[k] * lx + ny[k] * ly + z * lz
      // Soft day/night line; the shadow side keeps some light so its colours still read.
      var key = ss(-0.2, 0.75, nl), s = 0.16 + 0.9 * key
      var t0 = tex[t4], t1 = tex[t4 + 1], t2 = tex[t4 + 2]
      var r = t0 * s * 1.08 + t0 * A0 * sc * z, g = t1 * s * 0.97 + t1 * A1 * sc * z, b = t2 * s * 0.86 + t2 * A2 * sc * z
      var ca = 0
      if (cl) {
        var ci = (uu[k] + rotC) | 0
        if (ci >= TW) { ci -= TW; if (ci >= TW) ci -= TW }
        ca = cl[row[k] + ci] / 255
        var cs = 200 * Math.min(1.05, s)
        r += (cs - r) * ca * 0.8; g += (cs - g) * ca * 0.8; b += (cs - b) * ca * 0.8
      }
      if (em) {
        var e = em[row[k] + ti]
        if (e) {
          var night = 1 - ss(-0.25, 0.2, nl)
          e = e / 255 * (night * 0.9 + 0.06) * (1 - ca * 0.6)
          r += C0 * e; g += C1 * e; b += C2 * e
        }
      }
      // Atmosphere rim, brighter towards the sun.
      var a = rim[k] * (0.22 + 0.5 * ss(-0.4, 0.6, nl))
      var o = pix[k] << 2
      out[o] = r + A0 * a; out[o + 1] = g + A1 * a; out[o + 2] = b + A2 * a; out[o + 3] = al[k]
    }
    this.sg.putImageData(this.img, 0, 0)
    var c = this.g, C = this.C, R = this.R, m = C / 2, hS = this.hS
    c.clearRect(0, 0, C, C)
    c.drawImage(this.hc, m - hS / 2, m - hS / 2)
    if (P.ring) this.ring(-1)
    c.drawImage(this.sp, m - R, m - R)
    if (P.ring) this.ring(1)
  }

  var planets = [], world = null, pio = null
  function addPlanet(key, d, pr, light, every, onready) {
    var p = new Planet(key, d, pr, light)
    p.every = every
    p.cv.__pl = p
    planets.push(p)
    loadTex(key, function (r) {
      p.tex = r.tex
      p.cl = r.cl
      p.em = r.em || null
      p.draw(0)
      if (onready) onready()
    })
    return p
  }
  function tickPlanets(now) {
    for (var i = 0; i < planets.length; i++) {
      var p = planets[i]
      if (!p.vis || !p.tex || now - p.last < p.every) continue
      p.draw(p.last ? Math.min(now - p.last, 100) : 0)
      p.last = now
    }
  }
  function navPR() { return Math.min(DPR, 1.75) }
  function layoutWorld() {
    if (!world) return
    // The whole planet, glow included, sits inside the top-right of the screen so no edge cuts it.
    var mob = W < 700
    var wd = Math.round(Math.min(W * (mob ? 0.5 : 0.3), 400))
    world.p.size(wd, Math.min(DPR, mob ? 1.5 : 1.2))
    var cs = world.p.cv.style, pad = parseFloat(cs.width)
    var cx = W - pad / 2 - (mob ? 2 : Math.max(16, W * 0.04)), cy = (mob ? 92 : 110) + wd / 2
    cs.left = cx - pad / 2 + 'px'
    cs.top = cy - pad / 2 + 'px'
    // Room below for the 1.5x zoom-in on arrival, so its bottom is not cut flat either.
    world.el.style.height = cy + pad * 0.75 + 'px'
  }
  function initPlanets(arrived) {
    if ('IntersectionObserver' in window) {
      pio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.target.__pl) e.target.__pl.vis = e.isIntersecting })
      }, { rootMargin: '120px' })
    }
    // Home: the planet links on the first screen.
    var links = doc.querySelectorAll('[data-planet]')
    for (var i = 0; i < links.length; i++) {
      var a = links[i], key = a.getAttribute('data-planet'), body = a.querySelector('.planet__body')
      if (!PLANETS[key] || !body) continue
      var p = addPlanet(key, body.clientWidth || 120, navPR(), null, 33, (function (a) {
        return function () { a.classList.add('is-live') }
      })(a))
      p.body = body
      body.appendChild(p.cv)
      if (pio) pio.observe(p.cv)
    }
    // Other pages: their own world hangs behind the top of the page.
    if (here !== 'home' && PLANETS[here]) {
      var el = doc.createElement('div')
      el.className = 'kl-world' + (arrived ? ' kl-zoom' : '')
      el.setAttribute('aria-hidden', 'true')
      world = { el: el, p: addPlanet(here, 300, 1, null, 50, function () { el.classList.add('is-live') }) }
      el.appendChild(world.p.cv)
      layoutWorld()
      doc.body.appendChild(el)
      if (pio) pio.observe(world.p.cv)
    }
  }
  function resizePlanets() {
    for (var i = 0; i < planets.length; i++) {
      var p = planets[i]
      if (p.body) p.size(p.orbitD || p.body.clientWidth || p.d, p.orbitD ? p.orbitPR : navPR())
    }
    layoutWorld()
  }

  // ── Full-screen menu (any [data-kl-menu] button opens it) ───────────────
  var MENU = [
    ['/', 'Home', '00', 'home'],
    ['/ideas', 'Work', '01', 'work'],
    ['/about', 'About', '02', 'about'],
    ['/security', 'Security', '03', 'security'],
    ['/get-started', 'Start', '04', 'start'],
  ]
  var menu = null, menuPlanets = [], menuBack = null
  function buildMenu() {
    menu = doc.createElement('div')
    menu.className = 'kl-menu'
    menu.id = 'kl-menu'
    menu.setAttribute('role', 'dialog')
    menu.setAttribute('aria-modal', 'true')
    menu.setAttribute('aria-label', 'Site menu')
    var rows = ''
    for (var i = 0; i < MENU.length; i++) {
      var m = MENU[i]
      rows += '<li><a class="kl-menu__row" href="' + m[0] + '" style="transition-delay:' + (0.08 + i * 0.06).toFixed(2) + 's"' +
        (m[3] === here ? ' aria-current="page"' : '') + '>' +
        '<span class="kl-menu__orb' + (m[3] === 'home' ? ' kl-menu__orb--home' : '') + '" data-orb="' + m[3] + '" aria-hidden="true"></span>' +
        '<span class="kl-menu__name">' + m[1] + '</span><span class="kl-menu__num">' + m[2] + '</span></a></li>'
    }
    menu.innerHTML =
      '<div class="kl-menu__top"><a class="kl-menu__brand" href="/" aria-label="KiruLabs home"><img src="/kiru-logo.png" alt="" width="28" height="28"><span translate="no">KIRULABS</span></a>' +
      '<button type="button" class="kl-menu__close" aria-label="Close menu">\u00d7</button></div>' +
      '<nav aria-label="Menu"><ul class="kl-menu__list">' + rows + '</ul></nav>' +
      '<div class="kl-menu__foot"><a class="kl-menu__cta" href="/get-started">Start a project</a><a class="kl-menu__mail" href="mailto:team@kirulabs.com">team@kirulabs.com</a></div>'
    doc.body.appendChild(menu)
    var orbs = menu.querySelectorAll('[data-orb]')
    for (var j = 0; j < orbs.length; j++) {
      var key = orbs[j].getAttribute('data-orb')
      if (!PLANETS[key]) continue
      // Menu icons stay lit from the front, so they read at 40px.
      var p = addPlanet(key, 40, navPR(), [-0.52, -0.55, 0.65], 50)
      p.vis = false
      p.menu = true
      menuPlanets.push(p)
      orbs[j].appendChild(p.cv)
    }
    menu.querySelector('.kl-menu__close').addEventListener('click', closeMenu)
    menu.addEventListener('click', function (e) {
      // A link to the page you are already on just closes the menu.
      var a = e.target.closest ? e.target.closest('a[href]') : null
      if (!a || e.defaultPrevented) return
      var u = new URL(a.href, window.location.href)
      if (u.origin === window.location.origin && u.pathname === window.location.pathname && !u.hash) { e.preventDefault(); closeMenu() }
    })
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return }
      if (e.key !== 'Tab') return
      var f = menu.querySelectorAll('a[href],button')
      var first = f[0], lastF = f[f.length - 1]
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); lastF.focus() }
      else if (!e.shiftKey && doc.activeElement === lastF) { e.preventDefault(); first.focus() }
    })
  }
  function setExpanded(v) {
    var bs = doc.querySelectorAll('[data-kl-menu]')
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-expanded', v ? 'true' : 'false')
      bs[i].setAttribute('aria-controls', 'kl-menu')
    }
  }
  function openMenu(btn) {
    if (!menu) buildMenu()
    menuBack = btn || doc.activeElement
    for (var i = 0; i < menuPlanets.length; i++) menuPlanets[i].vis = true
    root.classList.add('kl-menu-open')
    menu.classList.add('is-open')
    setExpanded(true)
    setTimeout(function () { var c = menu.querySelector('.kl-menu__close'); if (c) c.focus() }, 40)
  }
  function closeMenu() {
    if (!menu || !menu.classList.contains('is-open')) return
    menu.classList.remove('is-open')
    root.classList.remove('kl-menu-open')
    for (var i = 0; i < menuPlanets.length; i++) menuPlanets[i].vis = false
    setExpanded(false)
    if (menuBack && menuBack.focus) menuBack.focus()
  }
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-kl-menu]') : null
    if (!b) return
    e.preventDefault()
    openMenu(b)
  })

  // ── Stars and embers ────────────────────────────────────────────────────
  function spawn(s, far) {
    s.x = rnd(-1, 1) * SX
    s.y = rnd(-1, 1) * SY
    s.z = far ? rnd(0.8, 1) : rnd(0.04, 1)
    s.c = STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0]
    s.b = rnd(0.5, 1)
    s.p = rnd(0, 6.283)
    s.t = rnd(0.0008, 0.0026)
  }
  function spawnEmber(e, anywhere) {
    e.x = rnd(0, W)
    e.y = anywhere ? rnd(0, H) : H + 40
    e.r = rnd(8, 26)
    e.d = rnd(0.15, 0.6) // depth: parallax and speed
    e.a = rnd(0.05, 0.13)
    e.k = Math.random() < 0.5 ? 0 : 1
    e.p = rnd(0, 6.283)
  }

  // Sky stars: fixed 3D directions around the camera, so they turn exactly with the view.
  // Sizes follow a steep curve: nearly all are pin-pricks, a few are bright (like a real sky).
  var SKY_TINTS = ['217,235,255', '255,209,153', '166,230,255', '230,230,230']
  function makeSkyStars(n) {
    for (var i = 0; i < n; i++) {
      var z = rnd(-1, 1), a = rnd(0, 6.2832), r = Math.sqrt(1 - z * z)
      skyStars.push({ d: [r * Math.cos(a), z, r * Math.sin(a)], k: Math.pow(Math.random(), 7) * 2.4 + 0.5, p: rnd(0, 6.28), c: (Math.random() * 4) | 0 })
    }
  }
  var skyBuckets = []
  function drawSkyStars(now) {
    var R = cam.R, U = cam.U, Fw = cam.F, f = (H / 2) / Math.max(0.05, cam.tan * (1 - warp * 0.45))
    var hx = W / 2, hy = H / 2, w3 = warp * warp * warp, still = reduce.matches
    var i, b
    for (i = 0; i < 24; i++) { b = skyBuckets[i] || (skyBuckets[i] = []); b.length = 0 }
    for (i = 0; i < skyStars.length; i++) {
      var st = skyStars[i], d = st.d
      var z = d[0] * Fw[0] + d[1] * Fw[1] + d[2] * Fw[2]
      if (z < 0.2) continue
      var x = hx + f * (d[0] * R[0] + d[1] * R[1] + d[2] * R[2]) / z
      var y = hy - f * (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z
      if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue
      var tw = still ? 0.8 : 0.55 + 0.45 * Math.sin(now * 0.001 * (0.4 + st.p * 0.2) + st.p * 7)
      var ps = st.k * DPR, a = tw * Math.min(1, ps / 1.6)
      var lv = Math.min(5, (a * 6) | 0)
      skyBuckets[st.c * 6 + lv].push(x, y, Math.max(ps, 1.6) / DPR)
    }
    for (i = 0; i < 24; i++) {
      b = skyBuckets[i]
      if (!b.length) continue
      var alpha = ((i % 6) + 0.5) / 6 * 0.8, col = SKY_TINTS[(i / 6) | 0]
      ctx.fillStyle = 'rgba(' + col + ',' + alpha.toFixed(3) + ')'
      ctx.beginPath()
      for (var j = 0; j < b.length; j += 3) {
        var sz = b[j + 2]
        ctx.rect(b[j] - sz / 2, b[j + 1] - sz / 2, sz, sz)
      }
      ctx.fill()
      // Soft glow around the few bright stars.
      ctx.fillStyle = 'rgba(' + col + ',' + (alpha * 0.16).toFixed(3) + ')'
      ctx.beginPath()
      for (j = 0; j < b.length; j += 3) {
        if (b[j + 2] * DPR < 2.2) continue
        var g = b[j + 2] * 2.6
        ctx.rect(b[j] - g / 2, b[j + 1] - g / 2, g, g)
      }
      ctx.fill()
      if (w3 > 0.001) {
        // A jump stretches the sky stars outward from the centre.
        ctx.strokeStyle = 'rgba(' + col + ',' + Math.min(1, alpha + warp * 0.4).toFixed(3) + ')'
        ctx.lineWidth = 1
        ctx.beginPath()
        for (j = 0; j < b.length; j += 3) {
          ctx.moveTo(b[j], b[j + 1])
          ctx.lineTo(b[j] + (b[j] - hx) * w3 * 1.4, b[j + 1] + (b[j + 1] - hy) * w3 * 1.4)
        }
        ctx.stroke()
      }
    }
  }

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1)
    W = cv.clientWidth || window.innerWidth
    H = cv.clientHeight || window.innerHeight
    cv.width = Math.round(W * DPR)
    cv.height = Math.round(H * DPR)
    if (neb) {
      var s = W * H > 600000 ? 0.42 : 0.5
      neb.canvas.width = Math.max(2, Math.round(W * s))
      neb.canvas.height = Math.max(2, Math.round(H * s))
    } else {
      buildFlat()
    }
    F = Math.max(W, H) * 0.5
    SX = (W / 2) / F * 1.15
    SY = (H / 2) / F * 1.15
    var want = Math.max(220, Math.min(800, Math.round((W * H) / 1200)))
    if (!skyStars.length) makeSkyStars(W * H > 600000 ? 3200 : 2600)
    while (stars.length < want) { var st = {}; spawn(st, false); stars.push(st) }
    stars.length = want
    for (var i = 0; i < stars.length; i++) {
      stars[i].x = Math.max(-SX, Math.min(SX, stars[i].x))
      stars[i].y = Math.max(-SY, Math.min(SY, stars[i].y))
    }
    var ew = 0 // no drifting glows: real space has none
    while (embers.length < ew) { var e = {}; spawnEmber(e, true); embers.push(e) }
    embers.length = ew
    resizePlanets()
    if (orbit) orbit.measure()
    if (reduce.matches) render(0, 0)
  }

  function rgb(c, a) { return 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + a + ')' }

  function drawStars(now, dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
    if (neb) {
      ctx.clearRect(0, 0, W, H)
    } else {
      ctx.drawImage(flat, 0, 0, W, H)
    }

    ox += (tox - ox) * 0.04
    oy += (toy - oy) * 0.04
    cx = W / 2 + ox
    cy = H / 2 + oy

    // Embers: big soft glows drifting up, moving with scroll for depth.
    var sc = window.scrollY || 0
    var spanX = W + 160, spanY = H + 160
    function wrapX(v) { return ((v + 80) % spanX + spanX) % spanX - 80 }
    function wrapY(v) { return ((v + 80) % spanY + spanY) % spanY - 80 }
    if (warp < 0.6) {
      for (var j = 0; j < embers.length; j++) {
        var e = embers[j]
        e.y -= dt * 0.006 * e.d * (1 + warp * 20)
        var span = H + 80
        var ey = (((e.y - sc * e.d * 0.25 + cam.y * e.d) % span) + span) % span - 40
        var ex = wrapX(e.x + Math.sin(now * 0.0003 + e.p) * 12 + cam.x * e.d)
        var ga = e.a * (1 - warp) * (0.75 + 0.25 * Math.sin(now * 0.0012 + e.p))
        var grd = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.r)
        grd.addColorStop(0, rgb(pal[e.k], ga * 1.6))
        grd.addColorStop(0.4, rgb(pal[e.k], ga * 0.6))
        grd.addColorStop(1, rgb(pal[e.k], 0))
        ctx.fillStyle = grd
        ctx.fillRect(ex - e.r, ey - e.r, e.r * 2, e.r * 2)
      }
    }

    drawSkyStars(now)
    var w3 = warp * warp * warp
    var v = 0.00003 + w3 * 0.0032
    var trail = warp > 0.02 ? 1 + warp * 14 : 0
    // The flying star field only shows during a jump between pages; the sky stars do the rest.
    var flyA = Math.min(1, warp * 4)
    var camOn = cam.x || cam.y || cam.roll, rc = Math.cos(cam.roll), rs = Math.sin(cam.roll)

    ctx.lineCap = 'round'
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i]
      var pz = s.z
      s.z -= v * dt
      var sx = cx + (s.x / s.z) * F
      var sy = cy + (s.y / s.z) * F
      if (s.z <= 0.02 || sx < -80 || sx > W + 80 || sy < -80 || sy > H + 80) {
        spawn(s, true)
        continue
      }
      var offX = 0, offY = 0
      if (camOn) {
        // Far stars only turn with the camera: roll about the centre, then pan (wrapped).
        var px = sx - cx, py = sy - cy
        var qx = cx + px * rc - py * rs + cam.x, qy = cy + px * rs + py * rc + cam.y
        var wx = wrapX(qx), wy = wrapY(qy)
        offX = wx - qx; offY = wy - qy
        sx = wx; sy = wy
      }
      var near = 1 - s.z
      var tw1 = reduce.matches ? 1 : 0.7 + 0.3 * Math.sin(now * s.t + s.p)
      var a = Math.min(1, near * 1.3 + 0.34) * s.b * tw1
      var size = 0.7 + near * near * 2.3
      if (!flyA) continue
      a *= flyA
      if (trail) {
        var tz = Math.min(1, pz + v * dt * trail)
        var tx = cx + (s.x / tz) * F
        var ty = cy + (s.y / tz) * F
        if (camOn) {
          var tpx = tx - cx, tpy = ty - cy
          tx = cx + tpx * rc - tpy * rs + cam.x + offX
          ty = cy + tpx * rs + tpy * rc + cam.y + offY
        }
        ctx.strokeStyle = 'rgba(' + s.c + ',' + Math.min(1, a + warp * 0.45) + ')'
        ctx.lineWidth = size * (1 + warp * 0.6)
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(sx, sy)
        ctx.stroke()
      } else {
        ctx.fillStyle = 'rgba(' + s.c + ',' + a + ')'
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size)
        if (near > 0.82) {
          // A soft halo on the closest stars.
          ctx.fillStyle = 'rgba(' + s.c + ',' + a * 0.18 + ')'
          ctx.fillRect(sx - size * 1.6, sy - size * 1.6, size * 3.2, size * 3.2)
        }
      }
    }

    // A bright flash at the peak of the jump.
    if (warp > 0.75) {
      ctx.fillStyle = 'rgba(255,240,235,' + (warp - 0.75) * 0.5 + ')'
      ctx.fillRect(0, 0, W, H)
    }
  }

  var nebAt = 0, nebF = [0, 0, 0], nebR = [0, 0, 0], nebDim = -1
  function nebGap() {
    var F = cam.F, R = cam.R
    var d = Math.abs(F[0] - nebF[0]) + Math.abs(F[1] - nebF[1]) + Math.abs(F[2] - nebF[2]) +
      Math.abs(R[0] - nebR[0]) + Math.abs(R[1] - nebR[1]) + Math.abs(R[2] - nebR[2]) + Math.abs((cam.dim || 0) - nebDim)
    // While the view moves, the clouds must move with the stars on every frame, or they judder.
    if (d > 0.0015) return 1
    return W >= 700 || palDur ? 2 : 4
  }

  function render(now, dt) {
    if (palDur) {
      var k = Math.min(1, (now - palT0) / palDur)
      var e = 1 - Math.pow(1 - k, 3)
      var to = WORLDS[here]
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) pal[i][j] = palFrom[i][j] + (to[i][j] - palFrom[i][j]) * e
      if (k >= 1) palDur = 0
    }
    cloudT += (dt / 1000) * (0.6 + warp * warp * 18)
    if (!cam.ext) defaultCam(now)
    updatePlanetLight(dt)
    // The nebula is slow: every frame during a jump or while the camera moves; while the view
    // holds still, ~30fps (~15fps on a phone) as the clouds drift too slowly to see the steps.
    frameNo++
    if (warp > 0.02 || !dt || frameNo - nebAt >= nebGap()) {
      drawNebula()
      nebAt = frameNo
      nebF[0] = cam.F[0]; nebF[1] = cam.F[1]; nebF[2] = cam.F[2]
      nebR[0] = cam.R[0]; nebR[1] = cam.R[1]; nebR[2] = cam.R[2]
      nebDim = cam.dim || 0
    }
    drawStars(now, dt)
  }

  function frame(now) {
    var raw = last ? Math.max(0, now - last) : 16, dt = Math.min(50, raw)
    last = now
    // The camera keeps real time through a slow frame (up to 100ms), so a hitch does not also
    // slow the flight down.
    if (orbit) orbit.tick(Math.min(100, raw))
    render(now, dt)
    tickPlanets(now)
    raf = requestAnimationFrame(frame)
  }

  function start() {
    if (raf || reduce.matches || doc.hidden) return
    last = 0
    raf = requestAnimationFrame(frame)
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0 }


  // ── Home orbit: scrolling flies the camera from planet to planet ────────
  // The home page becomes one fixed screen with five stops: home, then one per planet. Each stop
  // is a camera pose (position, look point, field of view). A scroll step moves the target stop;
  // the camera follows on a critically damped spring along centripetal Catmull-Rom splines through
  // the poses, so the view swings round from one planet to the next. Planets, rocks, stars and
  // the nebula are all drawn from that camera, and each stop's panel fades in near its pose and
  // builds up. Without JS, or with reduced motion, the home page stays a normal scrolling page.
  function initOrbit() {
    var sky = doc.querySelector('.scene__sky'), hero = doc.querySelector('.scene__base')
    var panelEls = doc.querySelectorAll('.orbit-panel[data-station]')
    if (reduce.matches || !sky || !hero || !panelEls.length) return null
    var byWorld = {}, i, j
    for (i = 0; i < planets.length; i++) {
      var pl = planets[i]
      if (pl.body && pl.body.parentNode) byWorld[pl.body.parentNode.getAttribute('data-planet')] = pl
    }
    // Depth of each planet at home (world units): farther planets are bigger than they look.
    var DEPTH = { work: 14, about: 22, security: 18, start: 26 }
    // Camera stand-points (direction from each planet), chosen offline so every hop turns the
    // view left: the old planet leaves to the top right and the next sweeps in from the bottom left.
    // Phones (portrait) and wide screens place the planets differently, so each has its own set.
    var DIRS_P = [null, [0.79, -0.13, 0.6], [-0.64, 0.5, 0.59], [0.86, -0.26, 0.44], [-0.9, 0.42, -0.12]]
    var DIRS_L = [null, [0.74, 0.28, 0.61], [-0.78, 0.5, -0.39], [0.92, -0.26, -0.31], [-0.89, 0.37, 0.26]]
    var DIRS = DIRS_P
    var DIP = -0.12, ROLL = -0.6 // pitch dip and peak roll (rad) in flight
    var stops = [{ el: hero, key: 'home' }]
    var list = Array.prototype.slice.call(panelEls).sort(function (a, b) {
      return (+a.getAttribute('data-station')) - (+b.getAttribute('data-station'))
    })
    for (i = 0; i < list.length; i++) {
      var w = list[i].getAttribute('data-world'), p = byWorld[w]
      if (!p || !DEPTH[w] || stops.length >= DIRS.length) continue
      stops.push({ el: list[i], key: list[i].id, world: w, p: p, a: p.body.parentNode, left: list[i].classList.contains('orbit-panel--left') })
    }
    if (stops.length < 2) return null
    var N = stops.length
    var bodies = [], rocks = [], labels = doc.querySelectorAll('.scene__sky .plabel')
    for (i = 1; i < N; i++) bodies.push(stops[i])
    var rockEls = sky.querySelectorAll('.rock')
    for (i = 0; i < rockEls.length; i++) rocks.push({ el: rockEls[i] })

    // Build order for the panel entrances (CSS reads --b and --c).
    for (i = 0; i < N; i++) {
      var kids = stops[i].el.children
      for (j = 0; j < kids.length; j++) kids[j].style.setProperty('--b', j)
      var items = stops[i].el.querySelectorAll('.card,.person,.pillar,.step')
      for (j = 0; j < items.length; j++) items[j].style.setProperty('--c', j)
    }

    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual' } catch (_) {}
    root.classList.add('kl-orbit')
    window.scrollTo(0, 0)
    for (i = 0; i < bodies.length; i++) if (pio) pio.unobserve(bodies[i].p.cv)

    // Little vector helpers on [x, y, z] arrays.
    function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k] }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
    function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
    function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z) }
    function lerp(a, b, t) { return a + (b - a) * t }
    function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)] }
    function focal(fov) { return (H / 2) / Math.tan(fov * Math.PI / 360) }
    var UP = [0, 1, 0]

    var poses = [], skyL = 0, skyT = 0, portrait = true
    function measure() {
      portrait = H > W
      DIRS = portrait ? DIRS_P : DIRS_L
      var f0 = focal(portrait ? 54 : 40), fS = focal(portrait ? 64 : 50)
      var k, b, r = sky.getBoundingClientRect()
      skyL = r.left; skyT = r.top
      // Home: put each planet in 3D where it sits on the first screen, at its own depth.
      for (k = 0; k < bodies.length; k++) {
        b = bodies[k]
        b.a.style.left = b.a.style.top = b.a.style.visibility = b.a.style.zIndex = ''
        b.p.body.style.width = b.p.body.style.height = ''
        var sx = skyL + b.a.offsetLeft, sy = skyT + b.a.offsetTop, d = b.p.body.offsetWidth || 80, z = DEPTH[b.world]
        b.P = [(sx - W / 2) * z / f0, -(sy - H / 2) * z / f0, -z]
        b.R = d / 2 * z / f0
      }
      for (k = 0; k < rocks.length; k++) {
        var ro = rocks[k], el = ro.el
        el.style.left = el.style.top = el.style.visibility = ''
        el.style.removeProperty('--s')
        var rz = 9, rw = el.offsetWidth || 14
        ro.P = [(skyL + el.offsetLeft + rw / 2 - W / 2) * rz / f0, -(skyT + el.offsetTop + el.offsetHeight / 2 - H / 2) * rz / f0, -rz]
        ro.R = rw / 2 * rz / f0
      }
      // Look points sit at planet depth, so the view turns smoothly between poses.
      poses = [{ C: [0, 0, 0], L: [0, 0, -16], f: f0 }]
      for (k = 1; k < N; k++) {
        var st = stops[k], pl = st.p, ring = !!pl.P.ring
        // Station framing: on a phone the planet sits top right or top left above the panel;
        // on wide screens it sits beside the panel, on the other side.
        var D = portrait ? Math.min(W * 0.66, H * 0.34) : Math.min(H * 0.52, W * 0.32)
        if (ring) D /= 1.35
        var ax = portrait ? (k % 2 ? 0.66 : 0.36) * W - W / 2 : (st.left ? 0.7 : 0.3) * W - W / 2
        var ay = portrait ? 0.19 * H - H / 2 : 0.02 * H
        var dd = st.R * fS / (D / 2)
        var dir = norm(DIRS[k]), C = add(st.P, dir, dd)
        var fw = [-dir[0], -dir[1], -dir[2]], rt = norm(cross(fw, UP)), up = cross(rt, fw)
        var L = add(add(st.P, rt, -ax * dd / fS), up, ay * dd / fS)
        poses.push({ C: C, L: L, f: fS })
        // Paint the planet at its station size, so it stays sharp up close.
        var opr = Math.min(DPR, 1.25, 400 / D)
        pl.orbitD = Math.round(D)
        pl.orbitPR = opr
        pl.size(pl.orbitD, opr)
      }
      // View angles per stop; yaw is unwrapped so every hop turns the same way (left).
      angs = poses.map(function (o) { var F = norm(add(o.L, o.C, -1)); return [Math.atan2(F[0], -F[2]), Math.asin(Math.max(-1, Math.min(1, F[1])))] })
      for (k = 1; k < angs.length; k++) {
        while (angs[k][0] > angs[k - 1][0]) angs[k][0] -= 2 * Math.PI
        while (angs[k][0] < angs[k - 1][0] - 2 * Math.PI) angs[k][0] += 2 * Math.PI
      }
      apply(true)
    }
    var angs = []

    // Centripetal Catmull-Rom through the pose points.
    function spline(pts, seg, t) {
      var p1 = pts[seg], p2 = pts[seg + 1]
      var p0 = pts[seg - 1] || add(p1, add(p2, p1, -1), -1)
      var p3 = pts[seg + 2] || add(p2, add(p2, p1, -1), 1)
      var t0 = 0, t1 = t0 + Math.max(1e-4, Math.sqrt(dist(p0, p1)))
      var t2 = t1 + Math.max(1e-4, Math.sqrt(dist(p1, p2))), t3 = t2 + Math.max(1e-4, Math.sqrt(dist(p2, p3)))
      var u = t1 + (t2 - t1) * t
      var A1 = lerp3(p0, p1, (u - t0) / (t1 - t0)), A2 = lerp3(p1, p2, (u - t1) / (t2 - t1)), A3 = lerp3(p2, p3, (u - t2) / (t3 - t2))
      var B1 = lerp3(A1, A2, (u - t0) / (t2 - t0)), B2 = lerp3(A2, A3, (u - t1) / (t3 - t1))
      return lerp3(B1, B2, (u - t1) / (t2 - t1))
    }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }

    // Spring state: pos follows the target stop (agmedia-style critically damped spring).
    var pos = 0, target = 0, vel = 0, jy = 0.38, skipTo = -1, settled = true
    var camC, camF, camR, camU, camf

    function camera(p) {
      var seg = Math.min(N - 2, Math.max(0, Math.floor(p))), t = Math.max(0, Math.min(1, p - seg))
      var te = t + (ease(t) - t) * 0.3
      var Cs = poses.map(function (o) { return o.C })
      camC = spline(Cs, seg, te)
      camf = lerp(poses[seg].f, poses[seg + 1].f, te)
      // The view turns left through the stop angles, dipping down and rolling in flight, so the
      // scene spins past on a diagonal. At each stop the pose is exact (no dip, no roll).
      var sw = Math.sin(Math.PI * te), a0 = angs[seg], a1 = angs[seg + 1]
      var yaw = lerp(a0[0], a1[0], te), pitch = lerp(a0[1], a1[1], te) + (seg ? DIP * sw : 0)
      camF = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)]
      var rt = norm(cross(camF, UP)), up = cross(rt, camF)
      var roll = seg ? ROLL * Math.pow(sw, 0.6) : 0
      var c = Math.cos(roll), s = Math.sin(roll)
      camR = [rt[0] * c + up[0] * s, rt[1] * c + up[1] * s, rt[2] * c + up[2] * s]
      camU = [up[0] * c - rt[0] * s, up[1] * c - rt[1] * s, up[2] * c - rt[2] * s]
      // Background: far stars and clouds turn with the camera.
      cam.R = camR
      cam.U = camU
      cam.F = camF
      cam.tan = (H / 2) / camf
      cam.ext = true
      cam.roll = roll
      cam.dim = 0.3 * Math.min(1, p)
    }
    function project(P, R) {
      var d = add(P, camC, -1), z = dot(d, camF)
      if (z < 0.05) return null
      return { x: W / 2 + camf * dot(d, camR) / z, y: H / 2 - camf * dot(d, camU) / z, r: camf * R / z, z: z }
    }

    function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
    var heroGone = false // the hero builds in on arrival; it rebuilds only after it has left
    function apply(force) {
      camera(pos)
      var k, b, q, lim = Math.max(W, H)
      for (k = 0; k < bodies.length; k++) {
        b = bodies[k]
        q = project(b.P, b.R)
        var pad = b.p.P.ring ? 2.1 : 1.5
        if (!q || q.r * 2 > lim * 3 || q.x + q.r * pad < -40 || q.x - q.r * pad > W + 40 || q.y + q.r * pad < -40 || q.y - q.r * pad > H + 40) {
          b.a.style.visibility = 'hidden'
          b.p.vis = false
          continue
        }
        var dpx = q.r * 2
        b.a.style.visibility = ''
        b.a.style.left = (q.x - skyL).toFixed(1) + 'px'
        b.a.style.top = (q.y - skyT).toFixed(1) + 'px'
        b.a.style.zIndex = String(Math.max(1, Math.round(900 - q.z * 20)))
        b.p.body.style.width = b.p.body.style.height = dpx.toFixed(1) + 'px'
        // The planet (and its ring) turns with the camera roll.
        b.p.cv.style.transform = 'translate(-50%,-50%) rotate(' + cam.roll.toFixed(4) + 'rad) scale(' + (dpx / b.p.d).toFixed(4) + ')'
        b.p.roll = cam.roll
        b.p.vis = true
        // Paint only as sharp as it shows: full size up close, a half or a quarter when far.
        // A lower level needs 20% to spare before switching down, so it does not flicker.
        var need = dpx * Math.min(DPR, 1.25) / b.p.d, lv = b.p.orbitPR, cur = b.p.pr
        while (lv > 0.2 && lv * 0.5 >= need * (lv * 0.5 < cur ? 1.2 : 1)) lv *= 0.5
        if (lv !== cur) b.p.size(b.p.d, lv)
        b.p.every = dpx > b.p.d * 0.45 ? (W < 700 ? 45 : 33) : 66
      }
      for (k = 0; k < rocks.length; k++) {
        var ro = rocks[k]
        q = project(ro.P, ro.R)
        if (!q || q.x < -60 || q.x > W + 60 || q.y < -60 || q.y > H + 60 || q.r > 120) { ro.el.style.visibility = 'hidden'; continue }
        ro.el.style.visibility = ''
        ro.el.style.left = (q.x - q.r - skyL).toFixed(1) + 'px'
        ro.el.style.top = (q.y - q.r * 0.8 - skyT).toFixed(1) + 'px'
        ro.el.style.setProperty('--s', (q.r * 2).toFixed(1) + 'px')
      }
      var la = clamp01(1 - pos * 5)
      for (k = 0; k < labels.length; k++) labels[k].style.opacity = la < 1 ? la.toFixed(3) : ''
      // Panels: opacity and a 70px slide from the distance to their stop. Phones hold the panel
      // still near its stop (a dead zone) so the camera settles before the text moves.
      var dz = portrait ? 0.29 : 0
      for (k = 0; k < N; k++) {
        var el = stops[k].el, T = pos - k, a = Math.max(0, Math.abs(T) - dz)
        var wv = clamp01(1 - a * 4)
        if (skipTo >= 0 && k !== skipTo && k !== 0) wv = 0
        if (skipTo >= 0 && k === 0 && skipTo !== 0) wv = Math.min(wv, clamp01(1 - pos * 4))
        el.style.opacity = wv < 1 ? wv.toFixed(3) : ''
        el.style.transform = wv > 0 && a > 0 ? 'translate3d(0,' + (-(T < 0 ? -1 : 1) * a * 70).toFixed(1) + 'px,0)' : ''
        el.style.visibility = wv > 0 ? 'visible' : 'hidden'
        var cl = el.classList
        if (k === 0) {
          if (wv < 0.002) { heroGone = true; cl.remove('built') }
          else if (wv > 0.05 && heroGone) { heroGone = false; cl.add('built') }
        } else if (wv > 0.05 && !cl.contains('built')) { cl.add('built'); el.scrollTop = 0 }
        else if (wv < 0.002 && cl.contains('built')) cl.remove('built')
        cl.toggle('live', wv > 0.6)
      }
    }

    function setHash(k) {
      try {
        var h = k ? '#' + stops[k].key : ''
        if (window.location.hash !== h) history.replaceState(history.state, '', window.location.pathname + window.location.search + h)
      } catch (_) {}
    }
    function goTo(k, fast) {
      k = Math.max(0, Math.min(N - 1, k))
      if (Math.abs(k - pos) > 1.2) { skipTo = k; jy = fast ? 0.5 : 0.38 + 0.1 * Math.min(3, Math.abs(k - pos) - 1) }
      else { skipTo = -1; jy = 0.38 }
      target = k
      settled = false
      setHash(k)
    }
    function step(dir) {
      var k = Math.round(target) + dir
      if (Math.abs(k - pos) > 1.35) return
      // Past the last stop, fly back home (like the reference's warp home).
      if (k >= N) { goTo(0, true); return }
      if (k < 0) return
      goTo(k)
    }

    var kasaLast = 0
    function tick(dt) {
      var f = Math.max(0, Math.min(dt / 1000, 0.15)), h = 2 / jy, d = Math.exp(-h * f)
      var m = pos - target, v = (vel + h * m) * f
      vel = (vel - h * v) * d
      pos = target + (m + v) * d
      if (Math.abs(pos - target) < 1e-4 && Math.abs(vel) < 0.001) {
        pos = target
        vel = 0
        if (!settled) {
          settled = true
          skipTo = -1
          jy = 0.38
          apply(true)
          // The Kasa swarm re-measures the links it must keep clear of when the page scrolls.
          window.dispatchEvent(new Event('scroll'))
          clearTimeout(kasaLast)
          kasaLast = setTimeout(function () { window.dispatchEvent(new Event('scroll')) }, 1700)
        }
      }
      cam.flow = Math.min(1, Math.abs(vel) / 2.5)
      if (!settled) apply(false)
      else cam.flow = 0
    }

    // ── Input: wheel, touch and keys step one stop at a time ──
    function blocked(t) {
      if (root.classList.contains('kl-menu-open') || leaving) return true
      return !!(t && t.closest && t.closest('.kasa,.kl-menu,input,textarea,select,[contenteditable]'))
    }
    // Let an inner scroller (a long panel, a card row) use the gesture while it can still scroll.
    function canScroll(el, dir) {
      for (; el && el.nodeType === 1 && el !== doc.body && el !== root; el = el.parentElement) {
        var cs = window.getComputedStyle(el), oy = cs.overflowY
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
          if (dir > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true
          if (dir < 0 && el.scrollTop > 1) return true
        }
      }
      return false
    }
    var acc = 0, lastWheel = 0, wheelDir = 0, armed = true, lastMag = 0
    function onWheel(e) {
      if (!orbit || blocked(e.target)) return
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1)
      var dx = e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? W : 1)
      if (Math.abs(dx) > Math.abs(dy)) return
      if (!dy) return
      var dir = dy > 0 ? 1 : -1
      if (canScroll(e.target, dir)) return
      e.preventDefault()
      var now = performance.now(), mag = Math.abs(dy)
      // One step per gesture: a pause, a new direction or a fresh, bigger burst starts a new one.
      if (now - lastWheel > 180 || dir !== wheelDir) { armed = true; acc = 0 }
      else if (!armed && Math.abs(pos - target) < 0.18 && mag >= 40 && mag > lastMag * 1.25 + 2) { armed = true; acc = 0 }
      lastWheel = now
      wheelDir = dir
      lastMag = mag
      acc += mag
      if (armed && acc >= 28) { armed = false; step(dir) }
    }
    var tx0 = 0, ty0 = 0, tt0 = 0, tMode = '', tStepped = false, tTarget = null
    function onTouchStart(e) {
      if (!orbit || e.touches.length !== 1 || blocked(e.target)) { tMode = 'off'; return }
      tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; tt0 = performance.now()
      tMode = ''; tStepped = false; tTarget = e.target
    }
    function onTouchMove(e) {
      if (tMode === 'off' || tMode === 'native' || tMode === 'h' || !e.touches.length) return
      var dx = e.touches[0].clientX - tx0, dy = e.touches[0].clientY - ty0
      if (!tMode) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
        if (Math.abs(dx) > Math.abs(dy)) { tMode = 'h'; return }
        tMode = canScroll(tTarget, dy < 0 ? 1 : -1) ? 'native' : 'v'
        if (tMode === 'native') return
      }
      if (e.cancelable) e.preventDefault()
      if (!tStepped && Math.abs(dy) >= 36) { tStepped = true; step(dy < 0 ? 1 : -1) }
    }
    function onTouchEnd(e) {
      if (tMode === 'v' && !tStepped && e.changedTouches.length) {
        var dy = e.changedTouches[0].clientY - ty0, dt = performance.now() - tt0
        if (Math.abs(dy) > 15 && Math.abs(dy) / Math.max(dt, 1) > 0.5) step(dy < 0 ? 1 : -1)
      }
      tMode = ''
    }
    function onKey(e) {
      if (!orbit || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || blocked(e.target)) return
      var k = e.key, dir = 0
      if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) dir = 1
      else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) dir = -1
      else if (k === 'Home') { e.preventDefault(); goTo(0); return }
      else if (k === 'End') { e.preventDefault(); goTo(N - 1); return }
      if (!dir) return
      if (k === ' ' && e.target && e.target.closest && e.target.closest('a,button')) return
      if (canScroll(doc.activeElement, dir)) return
      e.preventDefault()
      step(dir)
    }
    function stopOf(key) {
      if (key === 'process') key = 'start'
      for (var k = 0; k < N; k++) if (stops[k].key === key) return k
      return key === 'home' ? 0 : -1
    }
    // Links: same-page hashes and the home logo go to their stop; a planet flies to its stop,
    // and at its own stop it opens its page.
    orbitHook = function (a, u) {
      if (!orbit) return false
      if (u.pathname !== window.location.pathname) {
        var w = a.getAttribute('data-planet')
        if (!w || !a.closest('.scene__sky')) return false
        for (var k = 1; k < N; k++) if (stops[k].world === w) { if (k === target) return false; goTo(k); return true }
        return false
      }
      if (u.search !== window.location.search) return false
      var h = u.hash.slice(1), s = h ? stopOf(h) : 0
      if (s < 0) return false
      goTo(s)
      return true
    }
    function onHash() { var s = stopOf(window.location.hash.slice(1)); if (s >= 0 && s !== target) goTo(s) }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', onHash)

    // Open at the stop in the address (#work, #team, ...), without a flight.
    var first = stopOf(window.location.hash.slice(1))
    if (first > 0) { pos = target = first; heroGone = true }
    measure()

    function off() {
      root.classList.remove('kl-orbit')
      orbitHook = null
      cam.x = cam.y = cam.roll = cam.flow = cam.dim = 0
      cam.ext = false
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', onHash)
      var k
      for (k = 0; k < N; k++) {
        stops[k].el.style.opacity = stops[k].el.style.transform = stops[k].el.style.visibility = ''
        stops[k].el.classList.remove('built', 'live')
      }
      for (k = 0; k < bodies.length; k++) {
        var b = bodies[k]
        b.a.style.left = b.a.style.top = b.a.style.visibility = b.a.style.zIndex = ''
        b.p.body.style.width = b.p.body.style.height = ''
        b.p.cv.style.transform = ''
        b.p.roll = 0
        b.p.orbitD = 0
        b.p.vis = true
      }
      resizePlanets()
      for (k = 0; k < rocks.length; k++) {
        rocks[k].el.style.left = rocks[k].el.style.top = rocks[k].el.style.visibility = ''
        rocks[k].el.style.removeProperty('--s')
      }
      for (k = 0; k < labels.length; k++) labels[k].style.opacity = ''
    }

    window.klOrbit = { go: function (k) { goTo(k) }, get pos() { return pos } }
    return { tick: tick, measure: measure, off: off }
  }

  var leaveTimers = []
  function go(u, a) {
    if (leaving) return
    leaving = true
    closeMenu()
    var at = Date.now(), text = captionFor(u, a)
    setCaption(text)
    portal.classList.remove('instant')
    warpField.start(at)
    portal.classList.add('on')
    root.classList.add('kl-leaving')
    leaveTimers.push(setTimeout(function () { root.classList.add('kl-covered') }, COVER_MS))
    leaveTimers.push(setTimeout(function () {
      try {
        sessionStorage.setItem(PORTAL_KEY, JSON.stringify({ s: at, t: Date.now(), to: u.pathname, c: text, from: here }))
      } catch (_) {}
      window.location.assign(u.href)
    }, NAV_MS))
  }

  // Capture on window so this runs before Next.js <Link> handlers.
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (reduce.matches) return
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null
    if (!a) return
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-no-warp')) return
    var u
    try { u = new URL(a.href, window.location.href) } catch (_) { return }
    if (u.origin !== window.location.origin) return
    if (orbitHook && orbitHook(a, u)) { e.preventDefault(); e.stopPropagation(); return }
    if (u.pathname === window.location.pathname && u.search === window.location.search) return
    if (u.pathname.indexOf('/api/') === 0 || /\.[a-z0-9]{2,5}$/i.test(u.pathname)) return
    e.preventDefault()
    e.stopPropagation()
    go(u, a)
  }, true)

  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      tox = (e.clientX / W - 0.5) * -28
      toy = (e.clientY / H - 0.5) * -20
    }, { passive: true })
  }

  doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start() })
  window.addEventListener('resize', resize)
  if (reduce.addEventListener) reduce.addEventListener('change', function () {
    if (reduce.matches) { if (orbit) { orbit.off(); orbit = null } stop(); render(0, 0) } else start()
  })
  if (neb) {
    neb.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); neb.lost = true })
    neb.canvas.addEventListener('webglcontextrestored', function () { neb.lost = false })
  }

  // Back/forward cache: drop the warp so the restored page is visible again.
  function clearWarp() {
    leaving = false
    while (leaveTimers.length) clearTimeout(leaveTimers.pop())
    warpField.stop()
    portal.classList.remove('on', 'instant')
    root.classList.remove('kl-leaving', 'kl-covered', 'kl-arrive', 'kl-arriving', 'kl-enter')
  }
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return
    clearWarp()
    closeMenu()
    start()
  })
  window.addEventListener('pagehide', function () { warpField.stop() })


  if (hand && WORLDS[hand.from] && hand.from !== here) {
    palFrom = WORLDS[hand.from].map(function (c) { return c.slice() })
    pal = palFrom.map(function (c) { return c.slice() })
    palT0 = performance.now()
    palDur = 1800
  }

  resize()
  initPlanets(false)
  orbit = initOrbit()

  start()
})()
