import { expect, test } from 'claude-code/testing'

import { buildLook } from './looks'
import { buildScene, TRIMS } from './scene'

const LIMIT = 55000

for (const trim of TRIMS) {
  test(`${trim} fits the size limit, paints on Desktop and draws`, async $ => {
    expect(buildScene(trim).length < LIMIT).toBe(true)
    expect(buildLook(trim).problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])

    const ui = await $.ui.mount({
      plugin: 'starlight-ceiling',
      surface: 'desktop',
      component: 'Backdrop',
      props: { scene: trim, plugin: 'starlight-ceiling', glass: { blur: 4, opacity: 0.15 } },
    })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  })
}

test('another theme keeps its own backdrop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'starlight-ceiling',
    surface: 'desktop',
    component: 'Backdrop',
    props: { scene: 'midnight', plugin: 'event-horizon', glass: false },
  })
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})
