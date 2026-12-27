import type { ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import type { Trim } from './scene'

type Hex = `#${string}`

type Shade = {
  accent: Hex
  surfaces: readonly [Hex, Hex, Hex, Hex]
  text: readonly [Hex, Hex, Hex]
  user: Hex
  reply: Hex
  tool: Hex
  edge: Hex
}

export const SHADES: Record<Trim, Shade> = {
  midnight: {
    accent: '#b9ccff',
    surfaces: ['#07080c', '#0c0e14', '#11131b', '#161923'],
    text: ['#eef0f7', '#bcc2d1', '#989fb2'],
    user: '#1a1e2bd9',
    reply: '#090a10b8',
    tool: '#0e1018b8',
    edge: '#ffffff1f',
  },
  galaxy: {
    accent: '#f2b75c',
    surfaces: ['#050a16', '#09101f', '#0d1628', '#121c31'],
    text: ['#eaf1fb', '#b5c4da', '#92a4be'],
    user: '#12264bd9',
    reply: '#060c1abf',
    tool: '#0a1426bf',
    edge: '#8fd0ff2e',
  },
  cognac: {
    accent: '#ffb46b',
    surfaces: ['#120a06', '#1a0f09', '#22140d', '#2a1a11'],
    text: ['#f8ede0', '#d6c1ab', '#b59e87'],
    user: '#4a2a18d9',
    reply: '#140b07c2',
    tool: '#1d110ac2',
    edge: '#ffcf9430',
  },
}

export function buildLook(trim: Trim): { look: ThemeSetArgs; style: ThemeStyle; problems: string[] } {
  const shade = SHADES[trim]
  const { theme, problems } = makeColors({
    label: `Starlight ceiling, ${trim}`,
    only: 'dark',
    roles: { accent: shade.accent, danger: '#f08a78', success: '#86d3a4', warning: '#e8c26a', pro: '#b3a0ee' },
    dark: {
      gray: {
        anchors: {
          'surface-0': shade.surfaces[0],
          'surface-1': shade.surfaces[1],
          'surface-2': shade.surfaces[2],
          'surface-3': shade.surfaces[3],
          'text-primary': shade.text[0],
          'text-secondary': shade.text[1],
          'text-muted': shade.text[2],
        },
      },
    },
  })
  const message = { radius: 14, borderColor: shade.edge, borderWidth: 1, color: shade.text[0] } as const

  return {
    look: {
      colors: theme,
      overrideColorScheme: 'dark',
      backdrop: { scene: trim, glass: { blur: 1.5, tint: shade.surfaces[0], opacity: 0.15 } },
    },
    style: {
      UserMessage: { ...message, backgroundColor: shade.user, paddingX: 14, paddingY: 9 },
      AssistantMessage: { ...message, backgroundColor: shade.reply, padding: 14 },
      ToolUse: { color: shade.text[1], backgroundColor: shade.tool, radius: 8, paddingX: 8 },
    },
    problems,
  }
}
