// A fiber-optic star ceiling, drawn once per trim as one SVG string.

export type Trim = 'midnight' | 'galaxy' | 'cognac'

export const TRIMS: readonly Trim[] = ['midnight', 'galaxy', 'cognac']

type Paint = {
  leather: readonly [string, string, string]
  star: string
  tinted: string
  glow: string
  seam: string
  stitch: string
}

const PAINT: Record<Trim, Paint> = {
  midnight: {
    leather: ['#20222c', '#11131a', '#07080b'],
    star: '#ffffff',
    tinted: '#c4d6ff',
    glow: '#a9c2ff',
    seam: '#000000',
    stitch: '#8d94ad',
  },
  galaxy: {
    leather: ['#132244', '#0a1328', '#040812'],
    star: '#ffffff',
    tinted: '#8fd0ff',
    glow: '#5fb4ff',
    seam: '#01030a',
    stitch: '#6488bd',
  },
  cognac: {
    leather: ['#442616', '#28160c', '#120a05'],
    star: '#fff3dd',
    tinted: '#ffcf94',
    glow: '#ffb871',
    seam: '#080402',
    stitch: '#d08a56',
  },
}

const WIDTH = 1600
const HEIGHT = 1000
const PHASES = 6

// Glow layers for each star size, widest first: stroke width and opacity. More layers fade softer.
const BLOOM = [
  [[7, 0.18], [4.4, 0.42]],
  [[13, 0.1], [9.5, 0.16], [6, 0.38]],
  [[25, 0.06], [19, 0.08], [13.5, 0.13], [8.5, 0.36]],
] as const

function makeRandom(start: number): () => number {
  let seed = start

  return () => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }
}

// Seams that split the headliner into panels: two long rails and two cross seams.
const RAILS = ['M-20 104Q800 34 1620 104', 'M-20 912Q800 978 1620 912']
const CROSS = ['M452 78Q408 500 452 937', 'M1172 78Q1216 500 1172 937']

function onSeam(x: number, y: number): boolean {
  const t = x / WIDTH
  const sag = 4 * t * (1 - t)
  const bend = 22 * (1 - ((y - 508) / 442) ** 2)

  return (
    y < 126 - 35 * sag ||
    y > 890 + 33 * sag ||
    Math.abs(x - 452 + bend) < 18 ||
    Math.abs(x - 1172 - bend) < 18
  )
}

// One star per jittered grid cell keeps the lights close and even, as in a hand-set headliner.
// Each star is a zero-length stroke with a round cap, so one path holds many stars.
function buildStars(paint: Paint): string {
  const rand = makeRandom(20261)
  const sizes = [2.1, 3, 4]
  const step = 18
  const paths: string[] = Array.from({ length: sizes.length * PHASES }, () => '')
  const lastX: number[] = paths.map(() => 0)
  const lastY: number[] = paths.map(() => 0)

  for (let row = 0; row < HEIGHT / step; row++) {
    for (let column = 0; column < WIDTH / step; column++) {
      const x = Math.round((column + rand()) * step)
      const y = Math.round((row + rand()) * step)
      const pick = rand()
      const size = pick < 0.52 ? 0 : pick < 0.87 ? 1 : 2
      const slot = size * PHASES + Math.floor(rand() * PHASES)

      if (rand() < 0.94 && !onSeam(x, y)) {
        const dy = y - lastY[slot]!
        paths[slot] += `m${x - lastX[slot]!}${dy < 0 ? '' : ' '}${dy}h0`
        lastX[slot] = x
        lastY[slot] = y
      }
    }
  }

  return paths
    .map((d, slot) => {
      const size = Math.floor(slot / PHASES)
      const phase = slot % PHASES
      const color = phase === 1 || phase === 4 ? paint.tinted : paint.star

      const id = `sc-b${slot}`
      const layers = BLOOM[size]!
        .map(([width, opacity], i) => {
          const shape = i === 0 ? `<path id="${id}" d="${d}"/>` : `<use href="#${id}"/>`

          return `<g class="f" stroke-width="${width}" opacity="${opacity}">${shape}</g>`
        })
        .join('')

      const delay = -((slot * 1.7) % 7).toFixed(1)

      // The wide faint strokes under each star are the light it throws on the leather. They swell and fade.
      return `<g class="s p${phase}" style="--d:${delay}s"><g stroke="${paint.glow}">${layers}</g><g class="c" stroke="${color}" stroke-width="${sizes[size]}"><use href="#${id}"/></g></g>`
    })
    .join('')
}

function buildBrightStars(): string {
  const rand = makeRandom(77)
  let out = ''

  for (let i = 0; i < 70; i++) {
    const x = Math.round(rand() * WIDTH)
    const y = Math.round(rand() * HEIGHT)

    if (!onSeam(x, y)) {
      out += `<use class="s p${i % PHASES}" href="#sc-lamp" x="${x}" y="${y}"/>`
    }
  }

  return out
}

const TILE = 120
const CELLS = 12

// Creases between the pebbles of the leather: a honeycomb with nudged corners that tiles.
function buildCreases(): string {
  const rand = makeRandom(4242)
  const size = TILE / CELLS
  const nudge = Array.from({ length: CELLS * CELLS * 2 }, () => (rand() - 0.5) * size * 0.62)
  const corner = (column: number, row: number): string => {
    const at = (((row + CELLS) % CELLS) * CELLS + ((column + CELLS) % CELLS)) * 2
    const lift = (column + row) % 2 === 0 ? size * 0.17 : size * -0.17

    return `${(column * size + nudge[at]!).toFixed(1)} ${(row * size + lift + nudge[at + 1]!).toFixed(1)}`
  }
  let d = ''

  for (let row = 0; row <= CELLS; row++) {
    d += `M${corner(-1, row)}`
    for (let column = 0; column <= CELLS + 1; column++) {
      d += `L${corner(column, row)}`
    }
  }
  for (let row = -1; row <= CELLS; row++) {
    for (let column = 0; column <= CELLS; column++) {
      if ((column + row) % 2 === 0) {
        d += `M${corner(column, row)}L${corner(column, row + 1)}`
      }
    }
  }

  return d
}

// Padding that rolls into each seam, the seam itself, and a row of thread on both sides.
function buildSeams(paint: Paint): string {
  const rails = RAILS.join('')
  const cross = CROSS.join('')
  const rolls = [76, 62, 49, 37, 26, 16, 8]
    .map(width => `<path d="${rails}${cross}" stroke="#000000" stroke-width="${width}" opacity=".085"/>`)
    .join('')
  const thread = (d: string, move: string): string =>
    `<path transform="translate(${move})" d="${d}" stroke="${paint.stitch}" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="6 5" opacity=".62"/>`

  return `<g fill="none">${rolls}<path d="${rails}${cross}" stroke="${paint.seam}" stroke-width="2.4"/>${thread(rails, '0 -6')}${thread(rails, '0 6')}${thread(cross, '-6 0')}${thread(cross, '6 0')}</g>`
}

const NEBULA = `<g filter="url(#sc-soft)" fill="none" stroke-linecap="round">
<path class="n1" d="M-80 760C240 560 420 690 700 470S1240 330 1700 90" stroke="#1f7fc4" stroke-width="120" opacity=".34"/>
<path class="n2" d="M-60 860C300 640 520 740 820 520S1330 420 1700 220" stroke="#e39a35" stroke-width="46" opacity=".42"/>
<path class="n1" d="M80 560C360 470 560 560 860 360S1300 210 1640 20" stroke="#4fd0e0" stroke-width="38" opacity=".26"/>
</g>
<g fill="none" stroke-linecap="round">
<path d="M-40 830C300 620 520 720 820 500S1330 400 1660 210" stroke="#ffd58a" stroke-width="1.2" stroke-dasharray="3 7" opacity=".55"/>
<path d="M-40 850C310 636 530 734 830 514S1336 412 1660 226" stroke="#ffc266" stroke-width="1" stroke-dasharray="2 8" opacity=".45"/>
<path d="M-40 740C250 550 430 676 706 456S1240 316 1660 84" stroke="#8fe3ff" stroke-width="1.1" stroke-dasharray="3 8" opacity=".5"/>
<path d="M-40 760C256 566 440 690 716 472S1246 330 1660 100" stroke="#6fc4ff" stroke-width="1" stroke-dasharray="2 9" opacity=".4"/>
</g>`

const STYLE = `
.s{--t:2.6s;animation:da 19s ease-in-out infinite alternate}
.p1{--t:3.1s;--d:-3s;animation:db 23s ease-in-out -8s infinite alternate}
.p2{--t:3.7s;--d:-5s;animation:dc 27s ease-in-out -15s infinite alternate}
.p3{--t:2.8s;--d:-2s;animation:db 21s ease-in-out -4s infinite alternate}
.p4{--t:4.1s;--d:-6s;animation:da 25s ease-in-out -19s infinite alternate}
.p5{--t:3.4s;--d:-4s;animation:dc 29s ease-in-out -11s infinite alternate}
.c{animation:tw var(--t) ease-in-out var(--d,0s) infinite alternate}
.f{animation:gw var(--t) ease-in-out var(--d,0s) infinite alternate}
.h{animation:ha var(--t) ease-in-out var(--d,0s) infinite alternate}
@keyframes da{from{transform:translate(-9px,-4px)}to{transform:translate(9px,5px)}}
@keyframes db{from{transform:translate(8px,-6px)}to{transform:translate(-8px,6px)}}
@keyframes dc{from{transform:translate(-3px,8px)}to{transform:translate(4px,-8px)}}
@keyframes tw{from{opacity:.5}}
@keyframes gw{from{opacity:.04;stroke-width:3px}}
@keyframes ha{from{opacity:.12;r:8px}}
.g{animation:gl 16s ease-in-out infinite}
.g2{animation-duration:23s;animation-delay:-9s}
@keyframes gl{0%,100%{opacity:1}50%{opacity:.5}}
.n1{animation:nb 40s ease-in-out infinite alternate}
.n2{animation:nb 56s ease-in-out infinite alternate-reverse}
@keyframes nb{from{transform:translate(-18px,10px)}to{transform:translate(18px,-10px)}}
.m{opacity:0;animation:mt 24s linear infinite}
@keyframes mt{0%{opacity:0;transform:translate(0,0)}.6%{opacity:1}5%{opacity:0;transform:translate(620px,250px)}100%{opacity:0;transform:translate(620px,250px)}}
.w{opacity:0;animation:mw 31s linear infinite}
@keyframes mw{0%{opacity:0;transform:translate(0,0)}.5%{opacity:1}4%{opacity:0;transform:translate(-560px,240px)}100%{opacity:0;transform:translate(-560px,240px)}}
`

function meteor(kind: 'm' | 'w', delay: number, x: number, y: number): string {
  const tail = kind === 'm' ? -150 : 150

  return `<path class="${kind}" style="animation-delay:${delay}s" d="M${x + tail} ${y - 62}L${x} ${y}" stroke="url(#sc-${kind})" stroke-width="2.2" stroke-linecap="round"/>`
}

export function buildScene(trim: Trim): string {
  const paint = PAINT[trim]
  const creases = buildCreases()

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
<radialGradient id="sc-leather" cx=".56" cy=".38" r=".85"><stop offset="0" stop-color="${paint.leather[0]}"/><stop offset=".5" stop-color="${paint.leather[1]}"/><stop offset="1" stop-color="${paint.leather[2]}"/></radialGradient>
<radialGradient id="sc-halo"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".75"/><stop offset=".35" stop-color="${paint.glow}" stop-opacity=".2"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-pool"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".34"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-side"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".62"/><stop offset=".45" stop-color="${paint.glow}" stop-opacity=".24"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="sc-m"><stop offset="0" stop-color="${paint.glow}" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="sc-w"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></linearGradient>
<linearGradient id="sc-sheen" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".07"/><stop offset=".48" stop-color="#ffffff" stop-opacity="0"/><stop offset=".74" stop-color="#ffffff" stop-opacity=".1"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<pattern id="sc-grain" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse" patternTransform="rotate(24) scale(.68)"><path d="${creases}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round"/></pattern>
<g id="sc-lamp"><circle class="h" r="26" fill="url(#sc-halo)"/><circle class="c" r="2.7" fill="#ffffff"/></g>
<filter id="sc-hide" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".021 .027" numOctaves="3" seed="8" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="24" xChannelSelector="R" yChannelSelector="G"/>
<feGaussianBlur stdDeviation=".95" result="folds"/>
<feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="3" seed="3" result="pores"/>
<feComposite in="folds" in2="pores" operator="arithmetic" k2=".9" k3=".3" result="height"/>
<feDiffuseLighting in="height" surfaceScale="-1.15" diffuseConstant="1.25" lighting-color="#ffffff"><feDistantLight azimuth="238" elevation="52"/></feDiffuseLighting>
<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.3 0 0 0 1.28" result="shade"/>
<feSpecularLighting in="height" surfaceScale="-1.15" specularConstant=".5" specularExponent="16" lighting-color="${paint.stitch}"><feDistantLight azimuth="238" elevation="52"/></feSpecularLighting>
<feComponentTransfer result="shine"><feFuncA type="linear" slope=".5"/></feComponentTransfer>
<feMerge><feMergeNode in="shade"/><feMergeNode in="shine"/></feMerge>
</filter>
<filter id="sc-soft" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="34"/></filter>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sc-leather)"/>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sc-sheen)"/>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sc-grain)" filter="url(#sc-hide)"/>
<ellipse class="g" cx="70" cy="690" rx="330" ry="330" fill="url(#sc-side)"/>
<ellipse class="g g2" cx="40" cy="170" rx="300" ry="280" fill="url(#sc-side)"/>
<ellipse class="g g2" cx="1240" cy="260" rx="520" ry="270" fill="url(#sc-pool)" opacity=".7"/>
${trim === 'galaxy' ? NEBULA : ''}
${buildSeams(paint)}
<g fill="none" stroke-linecap="round">${buildStars(paint)}</g>
${buildBrightStars()}
<g fill="none">${meteor('m', 3, 380, 150)}${meteor('w', 14, 1380, 120)}${meteor('m', 20, 760, 420)}</g>
</svg>`
}
