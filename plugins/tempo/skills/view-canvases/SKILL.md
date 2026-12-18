---
name: view-canvases
description: Find Tempo canvases and storyboards in a local repo, open a canvas in the browser, capture a storyboard screenshot, or share a Tempo canvas. Use when the user says "open this canvas", "show me the canvas", "preview the canvases" or "share this canvas".
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
If reading this through `tempo guide`, reuse the command that printed it instead.

## Find the canvas

Canvases are `index.canvas.tsx` files under the folder `paths.canvases` in
`tempo/tempo.config.json` names, usually `tempo/designs/`; new ones go in
`tempo/designs/canvases/<name>/`. With the MCP tools, `canvas_list` lists
them with their `storyboard_names`. No `tempo/tempo.config.json` means the
project is not set up: follow `initialize-tempo`.

## Open a canvas in the browser

`tempo canvas preview start <canvas> --open --json` serves a live preview
of the project's canvases in the background and opens that canvas's page in
the user's browser. `<canvas>` is the canvas's path, its folder or its
`index.canvas.tsx`, relative or absolute, like
`tempo/designs/canvases/teaser`. When a preview of this project already
runs (the user's, or one another agent started), it uses that one instead
of starting another.

```sh
tempo canvas preview start tempo/designs/canvases/teaser --open --json
```

It waits for the canvas host, which a first start installs: allow it up
to ten minutes. Run it as an ordinary command, not as your tool's
background task. It returns by itself, and the preview keeps running after
this conversation ends.

What it prints:

- Exit 0 and one object,
  `{"id":…,"name":…,"project":…,"url":…,"canvasUrl":…,"pid":…,"state":"ready","log":…,"startedAt":…,"reused":…}`.
  It opened `canvasUrl`, the canvas's page. `reused: true` means the
  preview was already running.
- Exit 1 and nothing on stdout: it did not start, and stderr says why. With
  `is already in use`, the `--port` you passed is taken (without `--port`
  the preview takes any free port): run the same command with `--port 0`.
  `validate-canvas` step 2 explains the other reasons.

Give the user `canvasUrl`. If stderr says `Could not open a browser`, ask
them to open it. Tell them the preview keeps running until `tempo canvas
preview stop <name>` (the `name` it printed) stops it.

To see whether a preview runs, and at which URL, without starting one:
`tempo canvas preview list` (`--json` prints the same objects). To open
another canvas in a running preview: `tempo canvas preview open <name>
<canvas>`.

## Stop a preview

`tempo canvas preview stop <name>` stops that preview and everything it
started, waits until they are gone and prints what it stopped. `tempo
canvas preview stop --project` stops all of this project's previews,
including ones the user started. Stop a preview only when the user asks, or
one you started only to check something. Do not use `kill` or `pkill`
instead: `stop` also ends what the preview started, and touches nothing
else.

## Screenshot a storyboard

`tempo canvas screenshot <canvas> [storyboard-id...] --json` prints a PNG
path per storyboard; open each one. `validate-canvas` step 4 explains what
to look for. The MCP tool `canvas_screenshot` does the same: pass the canvas
folder relative to the canvases root and the exact storyboard ID, or omit
`storyboard` for the whole canvas.

## Share a canvas

Use the MCP tools: `tempo_list_orgs` and `tempo_list_projects` find the
project registered for the Git remote, then call `canvas_share` with those
IDs and the canvas path and give the user its `share_url`. Keep the default
member-only access unless the user asks for a public link. Sharing publishes
a preview and needs a clean checkout on a pushed branch. If the branch is
unpushed or the checkout is dirty, say what is missing and open the canvas
locally instead. Commit or push only when the user asks.
