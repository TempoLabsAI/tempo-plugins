---
name: view-canvases
description: Find Tempo canvases and storyboards in a local repo, open a canvas in the browser, capture a whole canvas or a storyboard, or share a Tempo canvas. Use when the user says "open this canvas", "show me the canvas", "preview the canvases" or "share this canvas".
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
The first npx run downloads the CLI. If that is blocked, report the host in
the error.
If reading this through `tempo guide`, reuse the command that printed it instead.

## Find the canvas

Canvases are `index.canvas.tsx` files under the folder `paths.canvases` in
`tempo/tempo.config.json` names, usually `tempo/designs/`; new ones go in
`tempo/designs/canvases/<name>/`. With the MCP tools, `canvas_list` lists
them with their `storyboard_names`. No `tempo/tempo.config.json` means the
project is not set up: follow `initialize-tempo`.

## Open a canvas in the browser

This is for the user's own computer. If the user can't open this machine's
`localhost`, as on a cloud runner, never hand over `canvasUrl`. Follow
"Finish on a remote machine" below instead.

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

## Screenshot a canvas or storyboard

`tempo canvas screenshot <canvas>` prints the path to a single PNG of the
whole canvas. Pass storyboard IDs or `--individual` for separate files.
Use `--scale 2` for double resolution. With `--json`, open `composite.png`
for the whole canvas or the PNG paths in `results` for individual boards.
Older CLIs only return `results`. See `validate-canvas` step 4 for what to
check. With the MCP tool
`canvas_screenshot`, pass the canvas folder relative to the canvases root.
Omit `storyboard` for the whole canvas or pass an exact ID for one board.

## Share a canvas

With the local MCP tools, `tempo_list_orgs` and `tempo_list_projects` find the
project registered for the Git remote, then call `canvas_share` with those
IDs and the canvas path and give the user its `share_url`. Keep the default
member-only access unless the user asks for a public link. Sharing publishes
a preview and needs a clean checkout on a pushed branch. If the branch is
unpushed or the checkout is dirty, say what is missing and open the canvas
locally instead. On a remote machine, use the CLI steps below instead of
`canvas_share`. Commit or push only when the user asks.

Without the MCP tools, run `tempo canvas share <canvas>` and return the link
it prints. It renders on this machine and needs sign-in or an API key, but no
hosted connector or Tempo GitHub App. See `tempo guide` for runner setup.

If a dependency install fails, report a project package or registry problem,
not a Tempo sign-in problem. If the packages the canvas needs are already
prepared and `tempo canvas share --help` lists `--skip-install`, add it to
that `canvas share` or `canvas screenshot` run. The canvas must still render.
If sharing fails, there is no link to give. Never construct one or fall back
to hosted rendering.

## Finish on a remote machine

After creating or editing a canvas where the user can't open `localhost`,
finish with a Tempo link unless they declined. Use existing Tempo access with
permission to share the project.

1. Check `tempo auth status --json`. For an API key, `tempo auth --help` must
   also show `cli.tempo.new`. The checkout needs a named branch and a remote
   registered to a Tempo project the account belongs to.
2. If the canvas already has a public link, get explicit consent before
   updating it with `--public`. Never turn on public access yourself.
3. Run `tempo canvas share <canvas>`. If it refuses only because of
   uncommitted or unpushed work and `tempo canvas share --help` lists
   `--allow-unpushed`, retry with that flag. `canvas_share` has no such
   option. Do not commit or push just to share.
4. Give the user the link it prints. After `--allow-unpushed`, say the preview
   includes unpushed work, so the branch's code may differ or be unavailable
   to the recipient. Name any route storyboards: the shared preview omits them.

Sharing the same canvas and branch again keeps the URL and replaces its
preview. Share again after later edits.

If browser downloads are blocked, recent CLIs can reuse installed Chromium
or Chrome. For a custom location, set `TEMPO_CHROMIUM_EXECUTABLE_PATH` to
the trusted executable's absolute path. `TEMPO_MCP_NO_AUTO_INSTALL=1`
prevents browser downloads.

If access, setup or a needed flag is missing, or sharing fails or isn't safe,
attach the PNG from `tempo canvas screenshot <canvas>` and name the
exact blocker. Do not create a key or start an unattended sign-in.
