import { expect, test } from 'claude-code/testing'

const row = (props: object) =>
  ({
    plugin: 'prompt-marker',
    component: 'UserMessage',
    requestId: 'm1',
    props: { text: 'hello there', origin: { kind: 'composer' }, isExpanded: false, ...props },
  }) as const

test('a typed prompt gets the marker and its whole text', async ($) => {
  const ui = await $.ui.mount({ ...row({ text: 'line one\nline two' }), surface: 'terminal' } as never)
  expect((await ui.find({ type: 'Text', text: /❯/ }))?.text).toBe('❯ ')
  expect((await ui.find({ type: 'Text', text: /line one/ }))?.text).toBe('line one\nline two')
  await ui.unmount()
})

test('a task notification and other surfaces keep the engine drawing', async ($) => {
  const cases = [
    { ...row({ origin: { kind: 'task-notification' } }), surface: 'terminal' },
    { ...row({}), surface: 'desktop' },
  ]
  for (const c of cases) {
    const ui = await $.ui.mount(c as never)
    expect(await ui.find({ type: 'Text', text: /❯/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('a reply gets the emoji without breaking its markdown', async ($, on) => {
  // Stands for the engine: draws the text it is handed.
  on('ui.render', { component: 'AssistantMessage' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{e.props.text}</Text>
  })
  const cases: [string, string, boolean?, string?][] = [
    ['Hello', '🤖 Hello'],
    ['**Bold** start', '🤖 **Bold** start'],
    ['## Title\n\nBody', '## 🤖 Title\n\nBody'],
    ['| a | b |\n|---|---|', '🤖\n\n| a | b |\n|---|---|'],
    ['a | b\n--- | ---', '🤖\n\na | b\n--- | ---'],
    ['- one\n- two', '🤖\n\n- one\n- two'],
    ['1. one', '🤖\n\n1. one'],
    ['```js\nx\n```', '🤖\n\n```js\nx\n```'],
    ['A later block', 'A later block', false],
    ['On the desktop', 'On the desktop', true, 'desktop'],
  ]
  for (const [text, drawn, isFirstOfReply = true, surface = 'terminal'] of cases) {
    const ui = await $.ui.mount({
      plugin: 'prompt-marker',
      component: 'AssistantMessage',
      requestId: 'a1',
      surface,
      props: { text, isFirstOfReply },
    } as never)
    expect((await ui.find({ type: 'Text' }))?.text).toBe(drawn)
    await ui.unmount()
  }
})
