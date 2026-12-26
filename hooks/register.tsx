import type { EngineInterface, Register } from 'claude-code'

import { buildLook } from './looks'
import { buildScene, TRIMS } from './scene'
import type { Trim } from './scene'

const PLUGIN = 'starlight-ceiling'
const STORE_KEY = 'trim'
const DEFAULT_TRIM: Trim = 'midnight'

const scenes = new Map<Trim, string>()

function sceneFor(trim: Trim): string {
  const held = scenes.get(trim)

  if (held !== undefined) {
    return held
  }
  const built = buildScene(trim)
  scenes.set(trim, built)

  return built
}

function asTrim(value: unknown): Trim | undefined {
  return TRIMS.find(trim => trim === value)
}

async function applyTrim($: EngineInterface, trim: Trim): Promise<void> {
  const { look, style, problems } = buildLook(trim)
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.log(unpainted)
  }

  try {
    await $.theme.set({ ...look, style })
  } catch (error) {
    $.ui.log(String(error))
    await $.theme.set(look)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'starlight',
      description: 'Change the star ceiling trim: midnight, galaxy or cognac',
    })
    await applyTrim($, asTrim(await $.store.get(STORE_KEY)) ?? DEFAULT_TRIM)

    return next(e)
  })

  on('command.run', { command: 'starlight' }, async ($, e) => {
    const trim = asTrim(e.args.trim().toLowerCase())

    if (trim === undefined) {
      return { text: `Pick a trim: ${TRIMS.map(name => `/starlight ${name}`).join(', ')}` }
    }
    await $.store.set(STORE_KEY, trim)
    await applyTrim($, trim)

    return { text: `Star ceiling set to ${trim}.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const trim = asTrim(e.props.scene)

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== PLUGIN || trim === undefined) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={sceneFor(trim)} alt="A dark leather ceiling set with softly twinkling fiber-optic stars" />
  })
}
