---
name: tempo-project-content
description: Find and read issues, docs, or canvas comment threads in Tempo, get links to issues or docs, or make a requested update to Tempo content.
---

Use an existing Tempo connector first. For a scheduled task on a fresh
machine, attach a hosted OAuth connector if the scheduler can save it. For issues only,
use `https://mcp.tempo.new/mcp?toolsets=issues` and append `&readonly=1` for
read-only work. Verify `tempo_list_orgs` and
a read in a fresh run. Skip CLI setup when the connector covers the task.

For each `tempo` command the agent runs below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
The first npx run downloads the CLI. If that is blocked, report the host in
the error.
If reading this through `tempo guide`, reuse the command that printed it instead.

Use the plugin's MCP tools when available. Without them, use
`tempo tools --schemas --toolsets issues,docs,comments --json` to check the
arguments and `tempo call <tool> --input - --json` with a JSON object on stdin.

- Start with `tempo_list_orgs` and pass the relevant `orgId` to cloud tools.
  Use `tempo_list_projects` to match the repo when the organization or project
  is unclear.
- For issues, use `issues_search_issues` or `issues_list_issues`, then
  `issues_get_issue`. For docs, use `docs_search` or `docs_list_tree`, then
  `docs_get`. For canvas discussions, use `comments_list_for_canvas` with the
  registered project ID, branch, and repo-relative canvas folder, or use
  `comments_search`. Open replies with `comments_get_thread`.
- Read the target before making a requested write. Use `issues_get_share_link`
  or `docs_get_share_link` for links to those items and `canvas_share` for canvas
  links. Return the URL supplied by the tool. Never construct a Tempo share link
  yourself.
- For an unattended CLI job, check `tempo auth status --json`. A saved
  device login can renew on the same machine. Do not infer a logout from
  `expiresAt` alone. Never start a device approval loop or copy session files.
- For a fresh runner without a saved connector, verify `tempo auth --help`
  shows `cli.tempo.new` on both machines before setting any secret.
  Update older CLIs first. Have the owner run `tempo auth setup-token` privately
  on a trusted, signed-in computer. Never run it for them or request the
  key in chat. It gives **full account access for one year**.
  The owner can use `--name` at creation, then `tempo auth tokens` and
  `tempo auth revoke <tokenId>` from their signed-in computer.
- Use a private network secret for `cli.tempo.new` with header
  `Authorization` and prefix `Bearer`, or a trusted job secret named
  `TEMPO_API_KEY`. Verify `signedIn: true` and `tokenId` in a fresh run,
  then read an item in the intended org. If verification fails, stop and
  report the error. See `tempo guide` for setup and version checks.
- For hosted OAuth, connect through the client. If an older login lacks
  permissions, have the owner reconnect. Never start CLI login to fix a
  hosted connector. Only show a `consentUrl` privately to the owner. For
  disconnection, give them the `disconnectUrl` from `tempo_list_orgs` when
  available. Never approve or restore access on their behalf.
- For CLI or local MCP device sign-in, show the user the returned link and
  code privately. The code is prefilled. Ask them to check the account and
  code before approving, then retry in the same environment.
