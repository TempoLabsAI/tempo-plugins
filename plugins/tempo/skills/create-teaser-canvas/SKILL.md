---
name: create-teaser-canvas
description: Build a first Tempo canvas that tours the app, one storyboard at a time, while the user watches it grow in a live preview. Use when the user says "create a teaser canvas", "make a first canvas" or "show me Tempo on this project", or after `initialize-tempo` when https://tempo.new/install asks for a teaser canvas.
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
The first npx run downloads the CLI. If that is blocked, report the host in
the error.
If reading this through `tempo guide`, reuse the command that printed it instead.

If `tempo/tempo.config.json` is missing, follow `initialize-tempo` first.

This is the user's first look at Tempo: one canvas,
`tempo/designs/canvases/teaser/index.canvas.tsx`, built one storyboard at a
time. Do not change the app's code, start a sign-in or set an app dev command,
and do not commit or push unless the user asked.

If the user can't open this machine's `localhost`, as on a cloud runner, do
not open a preview or give its URL. Attach each storyboard's screenshot as it
passes, then share the canvas under "Finish".

## How to work

- **Be quick.** Find files with your search tools (Grep, Glob), take the
  first candidate that fits, and read only the props and exports you need.
  Never read a large file whole or survey many options.
- **Never invent** variants, prop values or tokens: they come from the code.
- **Import paths:** work each one out from `tempo/designs/canvases/teaser/`
  (`../../../../src/...` when `src/` is at the repo root) and check the file
  exists before you import it.
- **Edit with your file tools:** write the file once, then add each
  storyboard with your edit tool. No python, `sed` or heredocs.

## Every storyboard goes through this loop

The messages in steps 1 and 6 are the tutorial. From storyboard 2 on, the
user watches the preview while you work, and these messages tell them what
is appearing and why. Write both for every storyboard.

1. Tell the user in one plain sentence what this storyboard adds and what
   it shows about Tempo.
2. Add it to the canvas file.
3. `tempo canvas validate tempo/designs/canvases/teaser`. Fix what it reports.
   On `host_setup_issue`, run step 4 first (it installs the host).
4. `tempo canvas screenshot tempo/designs/canvases/teaser <id> --json`, then
   open the PNG it names. Check it shows the real component with the app's
   styles at a sensible size. Judge from this PNG only; do not open the
   preview with other browser tools.
5. Wrong? Fix it and repeat 3 and 4. After two fixes that did not work,
   remove the storyboard, tell the user why in one sentence, and go on.
6. Tell the user in one sentence what they can see now. After storyboard 1 on
   their own computer, open the preview first (below) and say it is open and
   still growing.

Never write the next storyboard before this one passes. `validate-canvas`
explains each error. On a Next.js app, Next's own dev badge ("N" or
"1 Issue") can show in a board's corner: it belongs to Tempo's canvas host,
not the app. Mention it once; do not debug it.

## The canvas file

```tsx
import { Canvas, Storyboard } from "tempo-sdk/canvas";
import "../../../../src/index.css"; // what the app's entry imports
import { Button } from "../../../../src/components/ui/button";

function ButtonStates() {
  return (
    <div style={{ display: "flex", gap: 12, padding: 16 }}>
      <Button>default</Button>
      <Button variant="outline">outline</Button>
      <Button disabled>disabled</Button>
    </div>
  );
}

export default function Teaser() {
  return (
    <Canvas name="Teaser">
      <Storyboard id="button" name="Button" component={ButtonStates} layout={{ x: 0, y: 0 }} />
    </Canvas>
  );
}
```

- Import the stylesheets the app's entry (`src/main.tsx`, `app/layout.tsx`)
  imports, so storyboards look like the app.
- `id`, `name`, `route` and `layout` numbers are literals; ids are unique.
  With only `x` and `y` a board takes its rendered size.
- Functions in the canvas file only arrange real components or show real
  tokens. They never rebuild the app's UI.
- Layout: storyboards 1 to 3 in a row at `y: 0`, each `x` 80 px past the
  right edge of the one before (the screenshot reports `width`). Storyboards
  4 and 5 in a second row, 120 px below the tallest board of the first.

## The storyboards, in this order

1. **A component and its states.** The app's button, or else the simplest
   design-system component: few props, no providers, no data fetching. Show
   each variant, size and state its props support, labelled by prop value.
2. **Color palette.** The app's color tokens: CSS variables in its global
   stylesheet, `@theme` in Tailwind 4 CSS, `theme.colors` in a Tailwind
   config, or a theme file. A `Palette` function renders one swatch per
   light-mode token, labelled with its name and value as the source writes
   them. Show at most 40: a few shades from each color family (brand,
   neutrals, and status colors such as red, amber and green), not every
   shade of the first families. No tokens: skip it and say so in one
   sentence.
3. **A composite component.** A card, form, list item or panel, or a
   dialog's content rendered inline without its trigger or portal, that
   renders with literal props and no mocks.
4. **The landing page**, only if the app's public URL is certain: `homepage`
   in `package.json`, or a production URL in the README or deploy config
   that clearly is this app's site. Look once; without one, skip it and
   mention that in the summary. Import `RouteStoryboard` from
   `tempo-sdk/canvas`; a route board needs a width and a height:
   `<RouteStoryboard id="landing" name="Landing page" route="https://example.com" layout={{ x: 0, y: 400, width: 1280, height: 800 }} />`
5. **A larger piece of the real app.** A full screen if it renders without
   much work; if it needs sign-in, data loading or many providers, a large
   section that renders with props (a dashboard panel, a settings form).

## Open the preview after the first storyboard

Skip this on a remote machine. When storyboard 1 passes, run this as an
ordinary command, not a background task. It opens `canvasUrl` in the browser:

```sh
tempo canvas preview start tempo/designs/canvases/teaser --open --json
```

On `already in use`, add `--port 0`. If stderr says `Could not open a
browser`, give the user `canvasUrl`.

## Finish

A short summary: what each storyboard shows; what was skipped and why; the
canvas file; `canvasUrl` (the preview runs until `tempo canvas preview stop
<name>`). Then offer one or two next steps in plain words, without naming
commands or skills: putting real pages of the app on the canvas, which
needs its dev command; or documenting the whole design system on canvases.

On a remote machine, give a Tempo link in place of `canvasUrl`. Follow
"Finish on a remote machine" in `view-canvases` (`tempo guide view-canvases`).
If you can't share, attach a screenshot of the whole canvas and name the
exact blocker.
