---
name: tempo-project-content
description: Find and read issues, docs, or canvas comment threads in Tempo, get links to issues or docs, or make a requested update to Tempo content.
---

For each `tempo` command below, use `node "<skill-dir>/../../scripts/tempo-plugin-cli.cjs"`
in place of `tempo`, with this installed SKILL.md's absolute directory as
`<skill-dir>`. Keep the project as the working directory. The launcher checks
PATH and the script install, then uses npx if no compatible CLI is available.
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
- If a command or tool requests sign-in, show the user the returned link and
  code. Ask them to verify the code and approve access themselves, then retry
  the same request. Never ask for or paste tokens.
