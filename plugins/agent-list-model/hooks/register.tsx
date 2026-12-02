import type { AgentInfo, ModelEffort, Register } from 'claude-code'

// The same colors as ~/.claude/statusline.sh: the model cyan, the effort by level.
const MODEL_COLOR = 'cyan'
const EFFORT_COLOR: Record<ModelEffort, string> = {
  low: 'gray',
  medium: 'green',
  high: 'yellow',
  xhigh: 'magenta',
  max: 'red',
}

/** "claude-sonnet-5-5" -> "Sonnet 5.5", "claude-haiku-4-5-20251001" -> "Haiku 4.5". */
function modelName(id: string): string {
  const parts = id.replace(/\[.*\]$/, '').split('-')
  const family = parts.find((p) => /^[a-z]+$/i.test(p) && p.toLowerCase() !== 'claude')
  if (family === undefined) return id
  const version = parts.filter((p) => /^\d{1,2}$/.test(p)).join('.')
  const name = family.charAt(0).toUpperCase() + family.slice(1).toLowerCase()
  return version === '' ? name : `${name} ${version}`
}

/**
 * The model and effort the agent's last request actually carried; before its
 * first request, the ones it was started with. No effort means the request
 * sent none (a model without effort levels), as the status line shows none.
 */
function modelAndEffort(a: AgentInfo): { model?: string; effort?: ModelEffort | number } {
  const last = a.lastRequest
  if (last !== undefined) return { model: last.model, effort: last.effort }
  return { model: a.model, effort: a.effort }
}

const SEPARATOR = ' · '
// Below this many columns left for its own words, the row is drawn as it was.
const MIN_ROW_COLUMNS = 24

export const register: Register = (on) => {
  on('ui.render', { component: 'AgentRow' }, async ($, e, next) => {
    const row = await next(e)
    // Only the terminal: other surfaces draw a tree under their own row.
    if (e.surface !== 'terminal') return row
    const { model, effort } = modelAndEffort(e.props)
    if (model === undefined && effort === undefined) return row

    const modelText = model === undefined ? '' : modelName(model)
    const effortText = effort === undefined ? '' : `${model === undefined ? '' : ' '}·${effort}`
    const effortColor = typeof effort === 'string' ? EFFORT_COLOR[effort] : 'gray'
    const suffixColumns = SEPARATOR.length + modelText.length + effortText.length
    if (e.props.columns !== undefined && e.props.columns - suffixColumns < MIN_ROW_COLUMNS) return row

    // Claude Code's row fills the width and shrinks to fit (it cuts its own
    // words); the model and effort don't shrink, so they keep the right edge.
    // A Box holding the engine's row may only set its direction.
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row">
        {row}
        <Box flexShrink={0}>
          <Text dimColor>{SEPARATOR}</Text>
          {modelText !== '' && <Text color={MODEL_COLOR}>{modelText}</Text>}
          {effortText !== '' && <Text color={effortColor}>{effortText}</Text>}
        </Box>
      </Box>
    )
  }).catch((_$, e, next) => next(e))
}
