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
    leather: ['#15161f', '#0b0c12', '#050609'],
    star: '#ffffff',
    tinted: '#c4d6ff',
    glow: '#a9c2ff',
    seam: '#000000',
    stitch: '#5a6078',
  },
  galaxy: {
    leather: ['#0f1b38', '#081022', '#03060e'],
    star: '#ffffff',
    tinted: '#8fd0ff',
    glow: '#5fb4ff',
    seam: '#01030a',
    stitch: '#41618f',
  },
  cognac: {
    leather: ['#3a2114', '#21120b', '#0f0805'],
    star: '#fff3dd',
    tinted: '#ffcf94',
    glow: '#ffb871',
    seam: '#080402',
    stitch: '#a8673a',
  },
}

const WIDTH = 1600
const HEIGHT = 1000
const PHASES = 6

function makeRandom(start: number): () => number {
  let seed = start

  return () => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }
}

// Height of the dense band of stars at a given x: it sweeps from lower left to upper right.
function bandAt(x: number): number {
  return 690 - x * 0.33 + Math.sin(x / 210) * 70
}

// Each star is a zero-length stroke with a round cap, so one path holds many stars.
function buildStars(paint: Paint): string {
  const rand = makeRandom(20261)
  const sizes = [1.4, 2.1, 3]
  const paths: string[] = Array.from({ length: sizes.length * PHASES }, () => '')

  for (let i = 0; i < 2400; i++) {
    const x = rand() * WIDTH
    const spread = (rand() + rand() + rand() - 1.5) * 260
    const y = i % 5 < 3 ? bandAt(x) + spread : rand() * HEIGHT
    const pick = rand()
    const size = pick < 0.66 ? 0 : pick < 0.93 ? 1 : 2
    const slot = size * PHASES + Math.floor(rand() * PHASES)

    if (y > 0 && y < HEIGHT) {
      paths[slot] += `M${Math.round(x)} ${Math.round(y)}h0`
    }
  }

  return paths
    .map((d, slot) => {
      const size = Math.floor(slot / PHASES)
      const phase = slot % PHASES
      const color = phase === 1 || phase === 4 ? paint.tinted : paint.star

      return `<path class="s p${phase}" d="${d}" stroke="${color}" stroke-width="${sizes[size]}"/>`
    })
    .join('')
}

function buildBrightStars(): string {
  const rand = makeRandom(77)
  let out = ''

  for (let i = 0; i < 34; i++) {
    const x = Math.round(rand() * WIDTH)
    const y = Math.round(i % 3 === 0 ? rand() * HEIGHT : bandAt(x) + (rand() - 0.5) * 300)
    const r = Math.round(9 + rand() * 11)
    out += `<g class="s p${i % PHASES}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#sc-halo)"/><circle cx="${x}" cy="${y}" r="1.7" fill="#ffffff"/></g>`
  }

  return out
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
.s{animation:tw 7s ease-in-out infinite}
.p1{animation-duration:9s;animation-delay:-3s}
.p2{animation-duration:11s;animation-delay:-7s}
.p3{animation-duration:8s;animation-delay:-5s}
.p4{animation-duration:13s;animation-delay:-2s}
.p5{animation-duration:10s;animation-delay:-8s}
@keyframes tw{0%,100%{opacity:1}50%{opacity:.35}}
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
<radialGradient id="sc-leather" cx=".56" cy=".38" r=".85"><stop offset="0" stop-color="${paint.leather[0]}"/><stop offset=".5" stop-color="${paint.leather[1]}"/><stop offset="1" stop-color="${paint.leather[2]}"/></radialGradient>
<radialGradient id="sc-halo"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".75"/><stop offset=".35" stop-color="${paint.glow}" stop-opacity=".2"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-pool"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".34"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-side"><stop offset="0" stop-color="${paint.glow}" stop-opacity=".62"/><stop offset=".45" stop-color="${paint.glow}" stop-opacity=".24"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="sc-m"><stop offset="0" stop-color="${paint.glow}" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="sc-w"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${paint.glow}" stop-opacity="0"/></linearGradient>
<pattern id="sc-grain" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2 2h0M6.500 6.500h0" stroke="#000000" stroke-width="1.500" stroke-linecap="round" opacity=".5"/><path d="M2 3h0M6.500 7.500h0" stroke="#ffffff" stroke-width=".8" stroke-linecap="round" opacity=".09"/></pattern>
<filter id="sc-soft" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="34"/></filter>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sc-leather)"/>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sc-grain)"/>
<ellipse class="g" cx="70" cy="690" rx="330" ry="330" fill="url(#sc-side)"/>
<ellipse class="g g2" cx="40" cy="170" rx="300" ry="280" fill="url(#sc-side)"/>
<ellipse class="g g2" cx="1240" cy="260" rx="520" ry="270" fill="url(#sc-pool)" opacity=".7"/>
${trim === 'galaxy' ? NEBULA : ''}
<g fill="none">
<path d="M-20 90Q800 10 1620 90M-20 930Q800 1000 1620 930" stroke="${paint.seam}" stroke-width="5" opacity=".8"/>
<path d="M-20 80Q800 0 1620 80M-20 100Q800 20 1620 100M-20 920Q800 990 1620 920M-20 940Q800 1010 1620 940" stroke="${paint.stitch}" stroke-width="1.3" stroke-dasharray="9 6" opacity=".5"/>
</g>
<g fill="none" stroke-linecap="round">${buildStars(paint)}</g>
${buildBrightStars()}
<g fill="none">${meteor('m', 3, 380, 150)}${meteor('w', 14, 1380, 120)}${meteor('m', 20, 760, 420)}</g>
</svg>`
}
