# Tempo plugin

View Tempo canvases from a local Git checkout and read Tempo issues, docs, and
canvas comments in Claude Code, Codex, or Cursor. The plugin runs the published
`@tempo-ai/mcp` server with `npx`.

## Install

For Cursor and other setup options, see the [agent install guide](https://tempo.new/install).

Run these commands inside Claude Code.

```text
/plugin marketplace add TempoLabsAI/tempo-plugins
/plugin install tempo@tempo
```

Run these commands in a terminal for Codex.

```sh
codex plugin marketplace add TempoLabsAI/tempo-plugins
codex plugin add tempo@tempo
```

Start a new session in the repo you want to inspect. Canvas tools are available
in repos with `tempo/tempo.config.json`. The usual canvas location is
`tempo/designs/**/index.canvas.tsx`. Try asking "List the storyboards on the
settings canvas" or "Screenshot the sign-in storyboard."

## Requirements and sign-in

Use Node.js 20 or newer with `npx` on your PATH. Screenshots and share previews
require Playwright Chromium.

```sh
npx playwright install chromium
```

If the server still reports missing Chromium, run
`npm view @tempo-ai/mcp@latest dependencies.playwright` and install Chromium with
that Playwright version using `npx playwright@<version> install chromium`.
Captures use the repo's canvas host and its dependencies. The headless renderer
supports component and local HTML storyboards.

Listing canvases and taking local screenshots work without a Tempo account.
Sharing canvases and reading cloud content require Tempo sign-in. The first
protected call opens a browser. If it returns a sign-in link, open it, finish
signing in, and retry the call. To sign in ahead of time, run
`npx -y @tempo-ai/mcp@latest login`. The server saves the session in
`~/.tempo/auth.json`. On machines without a browser, set `TEMPO_AUTH_TOKEN` to a
Tempo personal access token.

## Skills

| Skill | Use it to |
| --- | --- |
| `initialize-tempo` | Set up a repo to hold canvases with `tempo init`. |
| `create-teaser-canvas` | Make a first canvas that shows one of the app's components. |
| `validate-canvas` | Check that the project, the canvas host and each canvas work, and find the cause when they do not. |
| `view-canvases` | Find canvases, screenshot a storyboard, or share a canvas. |
| `tempo-project-content` | Read and update Tempo issues, docs, and canvas comments. |

`initialize-tempo`, `create-teaser-canvas` and `validate-canvas` use the `tempo` CLI, so they work in
a repo that has no `tempo/tempo.config.json` yet.

## Main tools

| Task | Tools |
| --- | --- |
| Find canvases and storyboard IDs | `canvas_list` |
| Screenshot a supported storyboard or the whole canvas | `canvas_screenshot` |
| Create a browser link and publish a preview | `canvas_share`. The checkout must be clean and on a pushed branch in a registered project. Links are member-only by default. |
| Find the organization and registered project | `tempo_list_orgs`, `tempo_list_projects` |
| Find and read issues or get an issue link | `issues_list_issues`, `issues_search_issues`, `issues_get_issue`, `issues_get_share_link` |
| Find and read docs or get a doc link | `docs_list_tree`, `docs_search`, `docs_get`, `docs_get_share_link` |
| Read canvas comments and replies | `comments_list_for_canvas`, `comments_search`, `comments_get_thread` |
