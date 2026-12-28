// A fiber-optic star ceiling, drawn once per trim as one SVG string.

export type Trim = 'midnight' | 'galaxy' | 'cognac'

export const TRIMS: readonly Trim[] = ['midnight', 'galaxy', 'cognac']

type Paint = {
  leather: readonly [string, string, string]
  star: string
  cool: string
  warm: string
  glow: string
  shine: string
  stitch: string
}

const PAINT: Record<Trim, Paint> = {
  midnight: {
    leather: ['#1b1d24', '#0f1015', '#060709'],
    star: '#ffffff',
    cool: '#cfdcff',
    warm: '#ffe9cc',
    glow: '#a9c2ff',
    shine: '#aab2c8',
    stitch: '#6d7387',
  },
  galaxy: {
    leather: ['#0f1a33', '#080f20', '#03060d'],
    star: '#ffffff',
    cool: '#b9deff',
    warm: '#ffe2ac',
    glow: '#5fb4ff',
    shine: '#8fa9d6',
    stitch: '#4c6690',
  },
  cognac: {
    leather: ['#4a2a18', '#2c190f', '#130b06'],
    star: '#fff6e6',
    cool: '#ffe8c8',
    warm: '#ffd29a',
    glow: '#ffb871',
    shine: '#e0a878',
    stitch: '#b0744a',
  },
}

const WIDTH = 1600
const HEIGHT = 1000
const PHASES = 9

// Soft light around the clear stars, widest first: stroke width and opacity.
const BLOOM = [
  [17, 0.06],
  [12, 0.1],
  [8, 0.18],
  [4.8, 0.42],
] as const

function makeRandom(start: number): () => number {
  let seed = start

  return () => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }
}

// How crowded the ceiling is at a point: loose drifts of stars around a diagonal band.
function crowding(x: number, y: number): number {
  const band = Math.exp(-(((y - 820 + x * 0.42) / 210) ** 2))
  const drift = Math.sin(x / 97 + y / 151) * Math.sin(y / 83 - x / 211)

  return 0.24 + 0.5 * band + 0.26 * drift
}

// Each star is a zero-length stroke with a round cap, so one path holds many stars.
function scatter(rand: () => number, count: number, even: number): string {
  let d = ''
  let lastX = 0
  let lastY = 0

  for (let placed = 0; placed < count; ) {
    const x = Math.round(rand() * WIDTH)
    const y = Math.round(rand() * HEIGHT)

    if (rand() < even + crowding(x, y)) {
      d += `m${x - lastX}${y < lastY ? '' : ' '}${y - lastY}h0`
      lastX = x
      lastY = y
      placed++
    }
  }

  return d
}

function buildStars(paint: Paint): string {
  const rand = makeRandom(20261)
  const colors = [paint.star, paint.cool, paint.star, paint.warm, paint.star, paint.cool]
  let out = ''

  // Fine dust that barely changes.
  for (let layer = 0; layer < 3; layer++) {
    out += `<path class="d${layer}" d="${scatter(rand, 420, 0)}" stroke="${colors[layer]}" stroke-width="${[1.1, 1.3, 1.6][layer]}" opacity="${[0.55, 0.65, 0.75][layer]}"/>`
  }
  // Clear points of light that glow up and fade, each group in its own time.
  for (let phase = 0; phase < PHASES; phase++) {
    const id = `sc-s${phase}`
    const glow = BLOOM.map(
      ([width, opacity]) => `<use href="#${id}" stroke-width="${width}" opacity="${opacity}"/>`,
    ).join('')

    const color = colors[phase % colors.length]
    const size = phase % 2 === 0 ? 2.1 : 2.7

    // A dim star always shows. Its lit copy and glow fade in over it as one group, which keeps the layer count low.
    out += `<g class="d${phase % 3}"><g stroke="${color}" stroke-width="${size}" opacity=".4"><path id="${id}" d="${scatter(rand, 56, 0.2)}"/></g><g class="p${phase}"><g class="f"><g stroke="${paint.glow}">${glow}</g><use href="#${id}" stroke="${color}" stroke-width="${size}"/></g></g></g>`
  }

  return out
}

function buildBrightStars(): string {
  const rand = makeRandom(77)
  let out = ''

  for (let i = 0; i < 42; i++) {
    out += `<use class="p${i % PHASES}" style="--d:-${(rand() * 9).toFixed(1)}s" href="#sc-lamp" x="${Math.round(rand() * WIDTH)}" y="${Math.round(rand() * HEIGHT)}"/>`
  }

  return out
}

// One seam near the top and one near the bottom, clear of the conversation.
function buildSeams(paint: Paint): string {
  const seams = 'M-20 96Q800 40 1620 96M-20 926Q800 974 1620 926'
  const rolls = [34, 22, 12, 6]
    .map(width => `<path d="${seams}" stroke="#000000" stroke-width="${width}" opacity=".1"/>`)
    .join('')

  return `<g fill="none">${rolls}<path d="${seams}" stroke="#000000" stroke-width="1.6" opacity=".8"/><path transform="translate(0 5)" d="${seams}" stroke="${paint.stitch}" stroke-width="1" stroke-linecap="round" stroke-dasharray="5 4" opacity=".5"/></g>`
}

// Painted wisps of gas: the thin valleys of stretched noise, faded into a diagonal band.
function buildNebula(): string {
  const wisp = (id: string, y: number, height: number): string =>
    `<g mask="url(#sc-band)" transform="translate(0 ${y})"><rect x="-200" y="${500 - height / 2}" width="2000" height="${height}" filter="url(#${id})"/></g>`

  return `<g transform="rotate(-21 800 500)">${wisp('sc-blue', -50, 460)}${wisp('sc-gold', 70, 460)}</g>`
}

function wispFilter(id: string, color: string, seed: number, strength: number): string {
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".0016 .0075" numOctaves="4" seed="${seed}"/><feColorMatrix values="${color} 0 0 ${strength}"/></filter>`
}

const NEBULA_DEFS = `<linearGradient id="sc-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000000"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/></linearGradient><mask id="sc-band" maskUnits="userSpaceOnUse" x="-200" y="270" width="2000" height="460"><rect x="-200" y="270" width="2000" height="460" fill="url(#sc-fade)"/></mask>
${wispFilter('sc-blue', '0 0 0 0 .36 0 0 0 0 .62 0 0 0 0 .86 -4.2 -1', 5, 0.85)}
${wispFilter('sc-gold', '0 0 0 0 .87 0 0 0 0 .62 0 0 0 0 .2 -4.2 -1', 31, 0.75)}`

const STYLE = `
.d0{animation:da 38s ease-in-out infinite alternate}
.d1{animation:db 46s ease-in-out -14s infinite alternate}
.d2{animation:dc 54s ease-in-out -30s infinite alternate}
@keyframes da{from{transform:translate(-9px,-4px)}to{transform:translate(9px,5px)}}
@keyframes db{from{transform:translate(8px,-6px)}to{transform:translate(-8px,6px)}}
@keyframes dc{from{transform:translate(-4px,8px)}to{transform:translate(5px,-8px)}}
.p0{--t:2.6s;--d:-0s}.p1{--t:3.4s;--d:-3s}.p2{--t:2.9s;--d:-5.1s}.p3{--t:3.9s;--d:-2s}.p4{--t:3.1s;--d:-6.3s}.p5{--t:4.4s;--d:-4s}.p6{--t:2.7s;--d:-1.2s}.p7{--t:3.6s;--d:-7s}.p8{--t:4.1s;--d:-2.6s}
.f{animation:gw var(--t) ease-in-out var(--d) infinite alternate}
.c{animation:tc var(--t) ease-in-out var(--d) infinite alternate}
.h{animation:ha var(--t) ease-in-out var(--d) infinite alternate}
@keyframes gw{from,12%{opacity:0}to{opacity:1}}
@keyframes tc{from{opacity:.5}to{opacity:1}}
@keyframes ha{from,10%{opacity:.05;r:6px}to{opacity:1;r:24px}}
.g{animation:gl 16s ease-in-out infinite alternate}
.g2{animation-duration:23s;animation-delay:-9s}
@keyframes gl{from{opacity:.5}to{opacity:1}}
.m{opacity:0;animation:mt 47s linear infinite}
@keyframes mt{0%{opacity:0;transform:translate(0,0)}.4%{opacity:.9}2.6%{opacity:0;transform:translate(560px,226px)}100%{opacity:0;transform:translate(560px,226px)}}
`

function meteor(delay: number, x: number, y: number): string {
  return `<path class="m" style="animation-delay:${delay}s" d="M${x - 130} ${y - 52}L${x} ${y}" stroke="url(#sc-m)" stroke-width="1.5" stroke-linecap="round"/>`
}

export function buildScene(trim: Trim): string {
  const paint = PAINT[trim]
  const full = `width="${WIDTH}" height="${HEIGHT}"`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
<radialGradient id="sc-leather" cx=".6" cy=".3" r=".9"><stop offset="0" stop-color="${paint.leather[0]}"/><stop offset=".5" stop-color="${paint.leather[1]}"/><stop offset="1" stop-color="${paint.leather[2]}"/></radialGradient>
<radialGradient id="sc-halo"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".7"/><stop offset=".3" stop-color="${paint.glow}" stop-opacity=".2"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-side"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".5"/><stop offset=".45" stop-color="${paint.glow}" stop-opacity=".18"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="sc-m"><stop offset="0" stop-color="${paint.glow}" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<g id="sc-lamp"><circle class="h" r="24" fill="url(#sc-halo)"/><circle class="c" r="1.9" fill="#ffffff"/></g>
<filter id="sc-hide" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="turbulence" baseFrequency=".16 .19" numOctaves="3" seed="8"/>
<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 .6 0 0 0" result="height"/>
<feSpecularLighting in="height" surfaceScale="1.5" specularConstant=".55" specularExponent="11" lighting-color="${paint.shine}"><feDistantLight azimuth="238" elevation="50"/></feSpecularLighting>
</filter>
${trim === 'galaxy' ? NEBULA_DEFS : ''}
</defs>
<rect ${full} fill="url(#sc-leather)"/>
${trim === 'galaxy' ? buildNebula() : ''}
<rect ${full} filter="url(#sc-hide)" opacity=".16"/>
<ellipse class="g" cx="70" cy="690" rx="300" ry="330" fill="url(#sc-side)"/>
<ellipse class="g g2" cx="40" cy="170" rx="270" ry="280" fill="url(#sc-side)"/>
${buildSeams(paint)}
<g fill="none" stroke-linecap="round">${buildStars(paint)}</g>
${buildBrightStars()}
<g fill="none">${meteor(6, 520, 190)}${meteor(29, 1180, 330)}</g>
</svg>`
}
