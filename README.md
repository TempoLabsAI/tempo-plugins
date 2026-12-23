# Tempo plugin

View Tempo canvases from a local Git checkout and read Tempo issues, docs, and
canvas comments in Claude Code, Codex, or Cursor. The plugin starts one local
`tempo mcp --toolsets canvas,issues,docs,comments` server. Skip any manual
Tempo MCP setup in that host.

## Install

For scheduled tasks on disposable machines, use a [hosted OAuth
connector](https://docs.tempo.new/guides/install-mcp#remote-machines-and-cloud-agents)
instead of installing the local plugin. For issues only, add
`https://mcp.tempo.new/mcp?toolsets=issues` and attach it to the schedule.

For a private runner with a secret store, the CLI and local MCP server
also accept a [personal API key](https://docs.tempo.new/guides/install-mcp#personal-api-keys).
It has full account access. Keep it out of chat and project files.

For direct CLI use on a local or remote machine, follow the [agent install guide](https://tempo.new/install).

If you already configured a Tempo MCP server, use that setup or remove its
entry before installing the plugin.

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

For Cursor, copy `plugins/tempo` from this repository, including hidden files,
to `~/.cursor/plugins/local/tempo` and reload the window. On Windows use
`%USERPROFILE%\.cursor\plugins\local\tempo`. To update a manual copy, preserve
any local changes before replacing it with the current folder.

## Requirements and sign-in

Use Node.js 20 or newer. The plugin and its skills look for `tempo` on PATH
and then in `~/.tempo/bin` or `%USERPROFILE%\.tempo\bin`. They use the first
installation that supports `tempo help tools`. If none does, npx downloads
the current Tempo CLI. That first run needs your npm registry and
`releases.tempo.new`, and can outlast the host's startup timeout on a slow
network. For offline or faster startup, [install the CLI](https://tempo.new/install)
ahead of time.

If `tempo help tools` fails on an existing install, [install the current
CLI](https://tempo.new/install) and restart the host.
The launcher warns when it skips an outdated CLI and leaves it installed. If
an installed CLI starts and then fails, the launcher reports that error and
does not switch to another version. `tempo doctor` shows which copy is in use.
Local MCP sessions keep their running version until you restart the client.
If you set up a server by hand with `npx`, change its command to an installed
`tempo` with the arguments `mcp`.
For scheduled jobs, put the tested CLI version on PATH before launching
the plugin so it never needs the npx fallback.

Listing canvases and taking local screenshots work without a Tempo account.
The first screenshot may download Playwright Chromium. Sharing canvases and
reading cloud content require authentication. For scheduled jobs, use the
connector or key instructions above. For interactive use, run
`tempo auth login` or follow the returned link, check the prefilled code
and account, then retry. The CLI and plugin share the device session in
`~/.tempo/auth.json`. [Remote agent setup](https://tempo.new/install)

## Skills

| Skill | Use it to |
| --- | --- |
| `initialize-tempo` | Set up a repo to hold canvases with `tempo init`. |
| `create-teaser-canvas` | Make a first canvas that shows one of the app's components. |
| `validate-canvas` | Check that the project, the canvas host and each canvas work, and find the cause when they do not. |
| `view-canvases` | Find, screenshot or share a canvas, or capture individual boards. |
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
