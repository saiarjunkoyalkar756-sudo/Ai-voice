# Ralph (vendored, inspected) — AI long-running loop

Source: https://github.com/snarktank/ralph (cloned to `tools/_ralph-src/`, inspected 2026-12-15)
Files vendored here: `ralph.sh`, `CLAUDE.md` (Claude prompt), `prompt.md` (Amp prompt),
`prd.json.example`, `skills/prd/`, `skills/ralph/` — see `_ralph-src/` for full clone incl. `.claude-plugin/marketplace.json`.

## What it does
`ralph.sh [--tool amp|claude] [max_iterations]` (default amp, 10 iterations):
- requires `jq` (`jq -r '.branchName // empty' prd.json`) and a git repo
- per iteration: spawns ONE fresh agent (`claude --dangerously-skip-permissions --print < CLAUDE.md` or `amp --dangerously-allow-all < prompt.md`)
- agent picks highest-priority `passes:false` story in `prd.json`, implements ONE story, runs quality checks, commits `feat: [Story ID] - [Story Title]`, sets `passes:true`, appends learnings to `progress.txt`
- stops when output contains `<promise>COMPLETE</promise>`

## ⚠️ SAFETY — read before running (Master Prompt rules)
- **Unsandboxed:** `--dangerously-skip-permissions` / `--dangerously-allow-all`. Never run on `main`, never in an untrusted folder, never unattended without review.
- **Feature branch only:** `git checkout -b ralph/<name>` matching `branchName` in `prd.json` first.
- **jq on this machine:** installed via winget (`jqlang.jq` 1.8.2) at
  `C:\Users\koyal\AppData\Local\Microsoft\WinGet\Packages\jqlang.jq_Microsoft.Winget.Source_8wekyb3d8bbwe\jq.exe`
  — restart terminal or prepend that dir to PATH before running.
- Small stories only (one migration / one endpoint / one component). Split anything bigger.
- Review `git log` + `progress.txt` after every run; archives land in `archive/YYYY-MM-DD-<branch>/`.

## Skills (optional global install — NOT done by default)
Upstream README Option 3 (Claude marketplace): `/plugin marketplace add snarktank/ralph` then
`/plugin install ralph-skills@ralph-marketplace` → `/prd` and `/ralph` skills.
Manual: `cp -r skills/prd ~/.claude/skills/` (inspected before any copy; do not bulk-copy blindly).

## Voicely quality gate (put in prd acceptanceCriteria)
`python -m pytest <targeted> -q` must pass; Decimal billing; org_id from AuthContext only;
reversible `*.up.sql/*.down.sql`; no real PSTN calls without confirmation/DNC/consent/kill-switch.
