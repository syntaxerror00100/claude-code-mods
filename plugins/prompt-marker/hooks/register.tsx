import type { Register } from 'claude-code'

// Change these to taste.
const MARKER_COLOR = '#5fff87'
const PROMPT_COLOR = '#a8f0b8'
const AI_EMOJI = '🤖'

// Markdown that only works at the start of a line: code fence, table, quote,
// list, rule, HTML, indented code. Text put before it would break it.
const BLOCK_START = /^(```|~~~|\||>|[-*+]\s|\d+[.)]\s|([-*_])(\s*\2){2,}\s*(\n|$)|<| {4}|\t)/
// A table whose first row has no leading pipe: its second line gives it away.
const BARE_TABLE = /^[^\n]*\|[^\n]*\n\s*:?-+:?\s*\|/

/** The reply's markdown with the emoji in front, its formatting intact. */
function withAiEmoji(markdown: string): string {
  const text = markdown.replace(/^(\s*\n)+/, '')
  const heading = /^#{1,6}\s+/.exec(text)?.[0]
  if (heading !== undefined) return `${heading}${AI_EMOJI} ${text.slice(heading.length)}`
  if (BLOCK_START.test(text) || BARE_TABLE.test(text)) return `${AI_EMOJI}\n\n${text}`
  return `${AI_EMOJI} ${text}`
}

export const register: Register = (on) => {
  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    // Only what the person typed: a task's notification or another agent's
    // message is a UserMessage row too, and keeps Claude Code's drawing.
    const { text, origin, task, from } = e.props
    const isTyped = origin.kind === 'composer' || origin.kind === 'bridge'
    if (e.surface !== 'terminal' || !isTyped || task !== undefined || from !== undefined || text.trim() === '') {
      return next(e)
    }

    // The band's colors are the theme's, so my-dark-theme still sets them.
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box
        key="prompt"
        flexDirection="row"
        width="100%"
        marginTop={1}
        backgroundColor="userMessageBackground"
        hover={{ backgroundColor: 'userMessageBackgroundHover' }}
      >
        <Box flexShrink={0}>
          <Text color={MARKER_COLOR}>{'❯ '}</Text>
        </Box>
        <Box flexGrow={1} flexShrink={1}>
          <Text color={PROMPT_COLOR}>{text}</Text>
        </Box>
      </Box>
    )
  }).catch((_$, e, next) => next(e))

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    // Only the block with the ● that opens a reply, not each one after it.
    // Claude Code still draws the row, and the stored reply is unchanged.
    if (e.surface !== 'terminal' || !e.props.isFirstOfReply || e.props.text.trim() === '') return next(e)
    return next({ ...e, props: { ...e.props, text: withAiEmoji(e.props.text) } })
  }).catch((_$, e, next) => next(e))
}
