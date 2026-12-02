# agent-list-model

A Claude Code plugin that adds each sub-agent's model and effort to its row in the terminal's agent list, under the prompt:

```
● main
◯ tester    Run the unit tests      14s · ↓ 110.6k tokens · Sonnet 5.5 ·high
◯ reviewer  Review the API changes  14s · ↓ 107.9k tokens · Haiku 5.5 ·low
```

The colors match the [status line](../../README.md) in this repo: the model in cyan, the effort gray (low), green (medium), yellow (high), magenta (xhigh) or red (max).

- It shows the model and effort the agent's last request actually used. Before its first request, it shows the ones the agent was started with. A model with no effort setting shows the model only.
- The model and effort keep the right edge: Claude Code's own row shortens its task text to make room. When the terminal is too narrow for that, the row is drawn as Claude Code draws it.
- It only changes what the terminal draws, so it costs no tokens. It does nothing in the desktop app, VS Code or the mobile apps.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install agent-list-model --marketplace syntaxerror00100/claude-code-mods
```

Answer `y` to add the marketplace, then pick the user scope. From a shell:

```
claude plugin install agent-list-model --marketplace syntaxerror00100/claude-code-mods --scope user
```

Sessions that were already open pick it up after `/reload-plugins`.

To update after a change here: `claude plugin marketplace update claude-code-mods`, then `/reload-plugins`.

## Uninstall

```
claude plugin uninstall agent-list-model@claude-code-mods
```

## How it works

It is a hooks module (`hooks/register.tsx`) that hooks `ui.render` for the `AgentRow` component, the terminal's agent list row. It draws Claude Code's own row and its own `· <model> ·<effort>` beside it, from the agent's `lastRequest`. It reads nothing else, writes nothing and makes no network calls.
