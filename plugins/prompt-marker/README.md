# prompt-marker

A Claude Code plugin that makes your prompts easy to tell from the AI's replies when you scroll through a terminal session:

```
❯ how do I undo the last commit?

● 🤖 Run git reset --soft HEAD~1. It keeps your changes staged.
```

- **Your prompts** get a bright green `❯` and soft green text, on the theme's usual band.
- **Replies** get a 🤖 after the `●` that opens each part of a reply. A reply that starts with a table, list or code block has the 🤖 on a line of its own, so its formatting still works.
- Background task notices and messages from other agents keep Claude Code's own look, and so does the input box.
- It only changes what the terminal draws: the emoji isn't stored in the conversation or sent to the model, so it costs no tokens. It does nothing in the desktop app, VS Code or the mobile apps.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-marker --marketplace syntaxerror00100/claude-code-mods
```

Answer `y` to add the marketplace, then pick the user scope. From a shell:

```
claude plugin install prompt-marker --marketplace syntaxerror00100/claude-code-mods --scope user
```

Sessions that were already open pick it up after `/reload-plugins`.

To update after a change here: `claude plugin marketplace update claude-code-mods`, then `/reload-plugins`.

## Colors and emoji

They are constants at the top of `hooks/register.tsx`: `MARKER_COLOR` (the `❯`), `PROMPT_COLOR` (your text) and `AI_EMOJI`.

## Optional: a brighter band

The band behind your prompts comes from your Claude Code theme, and the dark theme's is faint. For a brighter one, save this as `~/.claude/themes/my-dark-theme.json` and pick `my-dark-theme` in `/theme`:

```json
{
  "name": "my-dark-theme",
  "base": "dark",
  "overrides": {
    "userMessageBackground": "#4a4a4a",
    "userMessageBackgroundHover": "#5a5a5a"
  }
}
```

## Uninstall

```
claude plugin uninstall prompt-marker@claude-code-mods
```

## How it works

It is a hooks module (`hooks/register.tsx`) with two `ui.render` hooks. For `UserMessage` it draws the row itself, only for prompts you typed. For `AssistantMessage` it puts the emoji in the displayed text and lets Claude Code draw the row. It writes nothing and makes no network calls. Tests: `claude plugin test plugins/prompt-marker`.
