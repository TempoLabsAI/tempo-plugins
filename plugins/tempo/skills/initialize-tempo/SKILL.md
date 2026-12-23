---
name: initialize-tempo
description: Set up a repo so it can hold Tempo canvases, with `tempo init`. Use when the user says "set up Tempo", "initialize Tempo", "add Tempo to this project" or "install Tempo here", when following https://tempo.new/install in a repo without `tempo/tempo.config.json`, or when a `tempo canvas` command reports "no Tempo project". Does not create canvases.
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
The first npx run downloads the CLI. If that is blocked, report the host in
the error.
If reading this through `tempo guide`, reuse the command that printed it instead.

This skill only initializes. Do not create a canvas or sample content, do not
set an app dev command, do not sign in, and do not commit or push unless the
user asked. Route storyboards need an app dev command; that is a separate step
with its own skill.

## 1. Check the CLI

Run `tempo help tools`. If it succeeds after skipping an older installation,
continue. Pass the upgrade advice to the user without changing their install.

## 2. Read the repo yourself

Work from the repository root. Before running anything, decide three things:

- **The app.** The package whose screens belong on canvases. In a monorepo
  (`workspaces` in `package.json` or `pnpm-workspace.yaml` listing several
  apps, `apps/*`, `packages/*`) pick the app the user means and ask if it is
  unclear. Note its folder relative to the root. A workspace file that lists
  only `.` and `tempo` is a single app.
- **The UI framework of its screens**: `react` (`.jsx`/`.tsx` components),
  `svelte`, `vue` or `astro`. Read the component files, not the server. A
  Rails, Django, Laravel or Express app whose views mount Vue components is a
  `vue` target. Init assumes `react` unless told otherwise (Nuxt implies
  `vue`).
- **The host**: `nextjs` if the app depends on `next`, `nuxt` for `nuxt`,
  `expo` for `expo`, otherwise `vite`. Valid pairs: react with vite, nextjs or
  expo; vue with vite or nuxt; svelte and astro with vite.

Flutter apps are not supported by `tempo init`. Tell the user to open the
project in the Tempo app, and stop.

## 3. Compare with what init detects

```sh
tempo init --dry-run --json
```

This writes nothing. It prints `projectRoot`, `host`, `ui`, `appDir` and
`canvasesDir`. Compare each with your reading. Where they differ, trust the
code you read and pass the flag: `--host`, `--ui`, `--app-dir <folder>`. In a
project with several apps it refuses until you pass `--app-dir`.

If `tempo/tempo.config.json` already exists, init keeps its choices and only
fills in a missing host or UI framework.

## 4. Say what you will add, then run it

Tell the user, in one or two lines, what init will add: a `tempo/` folder with
the config, the canvas host files and an empty `tempo/designs/canvases/`,
plus ignore entries in `.gitignore` (created if there is none). With `--ui astro` it also edits the
app's `astro.config.*` and `package.json`. Say too that the first preview
runs the install in `tempo/tempo.config.json` (`scripts.install`), which
installs the app's dependencies as well and can create a lockfile. Do not
wait for a reply unless something was unclear. Run init with the flags you
chose; for a Vue app in `apps/web`:

```sh
tempo init --json --app-dir apps/web --ui vue
```

The JSON adds `created`, `changed` and `warnings`. Report `created` and
`changed` to the user as they are. Act on every warning.

## 5. When init refuses

A refusal is one line on stderr starting `tempo init:`, a nonzero exit, and
nothing written. Never edit or delete the user's files to get past one. If
it conflicts with a choice your own run just wrote, undo that run: delete the
paths it listed in `created` and remove what it appended to the files in
`changed` (`git diff` shows it). Then run init again.

| Refusal says | Do |
| --- | --- |
| `--host "X" conflicts with the existing Y host` or `--ui "X" conflicts with apps[0].uiFramework` | The saved config wins. Drop the flag, or ask the user whether the saved choice is wrong. |
| `This project has several apps (A, B)` | Pass `--app-dir` with the folder of the app the user means; ask if it is unclear. |
| `--app-dir "X" conflicts with the existing app directory "Y"` | Same as a conflicting `--host`: drop the flag or ask the user. |
| `--app-dir "X" is not an app Tempo can use; it finds the app in "Y"` | Pass `--app-dir Y`, or check that X really is the app. |
| `--app-dir ... must be an existing folder inside the project` or `a relative path` | Pass a folder relative to the root that exists. |
| `The X host cannot render Y storyboards` | Pick a valid pair from step 2. |
| `No Nuxt app found in "X"` | Pass `--app-dir` with the Nuxt app's folder. |
| `--ui astro needs an Astro app` | The folder does not depend on `astro`. Check `--app-dir` and `--ui`. |
| `does not set up Flutter projects` | Tell the user to use the Tempo app. Stop. |
| `Found tempo.config.json at the project root` | An old layout. Tell the user to open the project in the Tempo app once to move it. Stop. |
| `Invalid tempo.config.json at ...` | The config is malformed. Show the user the error; do not rewrite their config. |
| `Expected a directory at X` or `outside the project` | A file sits where the canvases folder goes. Tell the user. |
| `--host must be ...`, `--ui must be ...`, `Usage:` | Fix the flag spelling. |

## 6. Check the host starts

Initialization is done when the canvas host installs and starts. Follow
the `validate-canvas` skill, steps 1 and 2 (with no canvas yet, that is
`tempo canvas preview start --new --name host-check --port 0`, then
`tempo canvas preview stop host-check`). Then tell the user what init
created, what the first start added, and that `tempo canvas preview start
--open` shows their canvases in the browser (`view-canvases` says how to
start it for them). If the user can't open this machine's `localhost`, as on a
cloud runner, leave out the preview. Once a canvas exists, follow
"Finish on a remote machine" in `view-canvases` to give them a Tempo link.
