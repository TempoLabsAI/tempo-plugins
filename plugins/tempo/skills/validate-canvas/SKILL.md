---
name: validate-canvas
description: Check that a Tempo project and its canvases work, and find the cause when they do not. Use after `tempo init`, after creating or editing a canvas or storyboard, or when the user says a canvas is blank, broken, unstyled, not loading or "won't start", or asks to check or verify a canvas. Covers project setup, the canvas host, canvas files, storyboard screenshots and route storyboards.
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
The first npx run downloads the CLI. If that is blocked, report the host in
the error.
If reading this through `tempo guide`, reuse the command that printed it instead.

Check in this order; a later check means nothing while an earlier one fails.
No command here needs a sign-in. The MCP tools `canvas_validate` and
`canvas_screenshot`, when present, do the same checks as steps 3 and 4.

## 1. The project is set up

Run `tempo init --dry-run --json`. Pass: exit 0, and `host`, `ui` and
`appDir` match the app. The `initialize-tempo` skill explains each refusal.

## 2. The host installs and starts

With a canvas, `tempo canvas screenshot <canvas>` (step 4) does this check.
It prints `Starting the canvas host in ...` on stderr; a first start runs
`scripts.install` from `tempo/tempo.config.json` and can take minutes.

In a project with no canvas yet, start a preview of its own, which waits
for its host, then stop it:

```sh
tempo canvas preview start --new --name host-check --port 0
tempo canvas preview stop host-check
```

Allow the first command up to ten minutes. Pass: it exits 0 after
`Preview: <url>`. `--new` and the name keep the check apart from a preview
the user or another agent runs; never stop a preview by another name. If it
says `a preview named host-check already runs`, another check is under way:
wait until `tempo canvas preview status host-check` exits 0 (it means the
host started) and leave stopping it to whoever started it.

Then tell the user what `git status --short` shows the first start added
besides init's files: the app's lockfile (and `tempo/`'s, unless a
workspace file such as `pnpm-workspace.yaml` lists `tempo`), and on Next.js
`tempo/next-env.d.ts` and a reconfigured `tempo/tsconfig.json`. `git check-ignore -v <app>/node_modules` names the
rule ignoring the app's `node_modules/`; if it prints nothing, or a file
outside the repo, tell the user the repo does not ignore it.

Fail: `the canvas devserver did not start: <reason>` (with "Last devserver
output" and the log path from `tempo canvas preview start`, or `the canvas
host did not start` as each storyboard's error from `screenshot`). The
output names the cause:

| Output contains | Cause and fix |
| --- | --- |
| `command not found` for npm, pnpm, yarn or bun | The package manager is missing. Install it or run `corepack enable`. |
| `Vite requires Node.js version`, `Unsupported engine`, `crypto.hash is not a function` | Wrong Node version. Use the one the app needs. |
| `ERESOLVE`, `ERR_PNPM_OUTDATED_LOCKFILE`, `YN0028`, `npm ci` "in sync" | Conflicting versions or a stale lockfile. Tell the user; never `--force`. |
| `EPERM`, `EACCES`, `EBUSY`, `TAR_ENTRY_ERROR` in `node_modules` | Another process or install holds the files. Stop it, retry. `ENOTEMPTY`: delete the named `node_modules`, retry. |
| `Another ... dev server is already running` | The user's own `next dev` or `nuxt dev` holds the app's lock. Ask them to stop it. |
| `nuxt: command not found` | The Nuxt app's dependencies are not installed. Install them in the app. |
| `JavaScript heap out of memory` | Set the environment variable `NODE_OPTIONS` to `--max-old-space-size=8192` and retry. |

## 3. The canvas file is well formed and its imports resolve

A canvas is a folder's `index.canvas.tsx`, for new canvases under
`tempo/designs/canvases/<name>/`. It default-exports a component returning
one `<Canvas>` from `tempo-sdk/canvas` with storyboards as children, like
`<Storyboard id="card" component={Card} props={{ title: "Hi" }} layout={{ x: 0, y: 0 }} />`.
Ids, names, routes and `layout` numbers are literals, and ids are unique.
A component storyboard's `layout` needs only `x` and `y`; the board then
takes the size its component renders at. With both `width` and `height` it
is that fixed box. Route and HTML storyboards need a width and height.

Run `tempo canvas validate <canvas>`. Every `<canvas>` in these commands is
the canvas's path, its folder or its `index.canvas.tsx`, relative or
absolute, like `tempo/designs/canvases/teaser`; never a bare name. It starts
nothing. Pass: exit 0, `valid`,
`0 type errors in canvas files`. Each issue prints as
`<kind>: <file>:<line> - <message>` with a `Fix:` line; `--json` prints the
`canvas_validate` result. `host not run` is expected. Type errors in app files never fail it.

| Issue or message | Cause and fix |
| --- | --- |
| `host_setup_issue` (`--json` check `dependencies_not_installed`) | The host was never installed. Run step 2 or 4 first. |
| `syntax_error`, `Unexpected token` | A file does not parse. Fix it first; it hides other issues. |
| `canvas_format`, `Duplicate storyboard id`, `missing_default_export`, `canvas_not_rendered` | The file's shape is wrong. Match the rules above. |
| `missing_file`, `Failed to resolve import "./x"` | A relative or alias import points at nothing. Fix the path. |
| `missing_export`, `does not provide an export named` | The module does not export that name. |
| `missing_package`, `Module not found` | The package is not installed where it is imported. Install the app's dependencies. |
| `server_component_import` | The storyboard reaches server-only code (`server-only`, `next/headers`). Render the client component with demo props. |
| `responsive` not on Storyboard props, `Missing "./x" specifier in "tempo-sdk"` | The project's `tempo-sdk` is older than the code expects. Tell the user. |

## 4. Each storyboard renders what it should

A passing check is not enough. Look at an image of every storyboard you
changed and compare it with what it should show.

```sh
tempo canvas screenshot <canvas> [storyboard-id...] --json
```

The command starts the host, captures the current files and stops what it
started. Open each PNG in `results`. Each entry gives the path in `png`
and the board's CSS size in `width` and `height`, or an `error`.
The command exits 1 if a board fails. Rerun after edits for fresh images.
Without IDs, open the path in `composite.png` to check the layout if present.
Use `--individual` to skip the composite for large canvases. Older CLI
versions only write individual images. Omit `--individual` and `--scale`
on those versions. The JSON exit status covers supported
boards. Check `composite.error` before trying to open the whole image.

Pass: the intended screen, with real content and styles, at the intended size.

| You see | Cause and fix |
| --- | --- |
| `storyboard rendered its error boundary: <message>` | The component threw. Give it the props, data and providers (router, theme, store) it gets from the app's entry. |
| `Timeout ... The page reported: <error>` | The canvas module threw while loading, usually at its top level. Fix that error. |
| `The canvas host could not load ...: ... (last status 500: <message>)` | The canvas does not compile. Run step 3. |
| A blank image | Nothing visible rendered. Check the component's data and sizes. |
| No styles | Storyboards do not run the app's entry. Import the stylesheets and fonts it imports. Tailwind's `No utility classes were detected` means missing `@source`. |
| Wrong size or clipped | Without a `layout` width and height, size the component's root element (or wrap it in a sized `div`). With them, the board is that box: change them, or make the root fill it. |
| `has no component or route storyboard "x"` | Use an id the message lists. HTML and Flutter storyboards are not captured. |

## 5. Route storyboards need the app

A route storyboard (`kind: "route"`) shows a page of the user's running app;
`screenshot` starts the app with `apps[0].start` and stops it afterwards.

- `Route storyboards need your app running`: no app dev command is set.
  Setting one is its own step; do it only if the user wants routes.
- `Your app is not serving: <error>`: the app's dev command failed (missing
  dependencies, a port clash, a missing env file). Fix it as for any dev
  server; ask only for credentials the user holds.
- `photographed at its layout size`: give the route board a width and height.
- A login page in the image: the route needs sign-in. Pick a public route.
