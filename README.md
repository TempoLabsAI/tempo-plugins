# Tempo plugin

View Tempo canvases from a local Git checkout and read Tempo issues, docs, and
canvas comments in Claude Code, Codex, or Cursor. The plugin starts one local
`tempo mcp --toolsets canvas,issues,docs,comments` server. Skip any manual
Tempo MCP setup in that host.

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

Use Node.js 20 or newer. The plugin and its skills look for `tempo` on PATH
and then in `~/.tempo/bin` or `%USERPROFILE%\.tempo\bin`. They use the first
installation that supports `tempo help tools`. If none does, npx downloads
`@tempo-ai/cli@latest` to its cache. That first run needs network access.
For offline startup, install the CLI ahead of time.

If `tempo help tools` fails on an existing install, run `tempo update` or
upgrade through the package manager that installed it, then restart the host.
The launcher warns when it skips an outdated CLI and leaves it installed.

Listing canvases and taking local screenshots work without a Tempo account.
The first screenshot may download Playwright Chromium. Sharing canvases and
reading cloud content require sign-in. Follow the returned sign-in link and
approve the device code in a browser, then retry. To sign in ahead of time,
run `tempo auth login`. The CLI and plugin share the session in
`~/.tempo/auth.json`.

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
