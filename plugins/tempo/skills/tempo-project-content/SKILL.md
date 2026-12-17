---
name: tempo-project-content
description: Find and read issues, docs, or canvas comment threads in Tempo, get links to issues or docs, or make a requested update to Tempo content.
---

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
- On the first protected call, Tempo opens a browser for sign-in. If the tool
  returns `auth_required`, give the user the returned sign-in URL and retry
  after they finish. Never ask for or paste tokens.
