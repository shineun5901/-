# Project Agent Instructions

## Startup

At the start of every new session:

1. Read `HANDOFF.md` first.
2. Run `git status` and inspect existing uncommitted changes.
3. Do not revert, overwrite, or discard existing changes unless explicitly instructed.
4. Inspect only the files relevant to the current task, especially files listed under `Working Files`.
5. Continue from the `Next` section of `HANDOFF.md`.

Do not read `HANDOFF_HISTORY.md` unless historical context is actually required.

The goal is to continue the project without requiring access to previous conversation history.

## Working Rules

- Preserve existing working code and uncommitted changes.
- Inspect relevant code before modifying it.
- Prefer small, focused changes over unnecessary large refactors.
- Follow the project's existing architecture, conventions, naming, and style.
- Do not modify unrelated files unless necessary.
- Do not introduce new dependencies unless necessary.
- If a new dependency is added, record the reason in `HANDOFF.md`.
- Never expose, print, commit, or copy secrets from `.env`, credentials, tokens, API keys, or similar files.
- Do not modify generated, vendor, build, or dependency files unless required.
- Do not assume existing uncommitted changes were created by the current session.

## Verification

After meaningful changes:

- Run the most relevant available tests.
- Run typecheck, lint, or build checks when appropriate.
- Prefer targeted verification over expensive full-project checks when sufficient.
- Record important verification results in `HANDOFF.md`.
- If verification fails, record the failure and likely cause.
- Do not claim a task is complete when relevant verification is still failing unless the failure is explicitly documented.

## Handoff

`HANDOFF.md` represents the CURRENT STATE of the project, not a chronological work log.

Update `HANDOFF.md` immediately when:

- a meaningful unit of work is completed,
- the current implementation direction changes,
- an important technical decision is made,
- a blocker or bug is discovered,
- verification reveals important information,
- the next agent would otherwise need previous conversation context to continue.

Do not wait until the end of the session to record important state.

This is important because a session may stop unexpectedly.

### Keep HANDOFF.md concise

- Prefer fewer than 100 lines.
- Remove obsolete information.
- Replace outdated state instead of continuously appending.
- Do not use it as a diary or conversation transcript.
- Keep only information needed to resume the current work.
- Move historical information to `HANDOFF_HISTORY.md` only when preserving it is genuinely useful.

## HANDOFF.md Content

Keep these sections current: Goal, Status, Working Files, Completed, In Progress, Next, Decisions, Issues / Blockers, Verification, and Important.

## Context Efficiency

- Keep `AGENTS.md` and `HANDOFF.md` concise.
- Do not repeatedly reread files whose relevant contents are already known.
- Read only the necessary portions of large files.
- Search for symbols, references, or filenames before opening many unrelated files.
- Do not scan the entire repository unless the task actually requires it.
- Do not read historical logs unless necessary.
- Avoid regenerating summaries already present in `HANDOFF.md`.
- Prefer repository evidence over assumptions.

## Git Safety

- Inspect `git status` before destructive or broad operations.
- Preserve pre-existing uncommitted changes.
- Never use `git reset --hard`, `git clean`, force push, or otherwise discard changes unless explicitly instructed.
- Do not overwrite another agent's unfinished work.
- Do not automatically revert changes simply because they are unfamiliar.
- When commits are requested, keep commits logically focused.

## When Something Is Unclear

1. Check `HANDOFF.md`.
2. Inspect the relevant code.
3. Inspect relevant tests and project documentation.
4. Search the repository for related implementations or conventions.
5. Prefer evidence from the repository over assumptions.

Ask the user only when the ambiguity materially affects the implementation and cannot reasonably be resolved from the project itself.

If an important assumption must be made, record it in `HANDOFF.md`.

## Completion

Before considering a task complete:

1. Verify the implementation where practical.
2. Update `HANDOFF.md`.
3. Remove obsolete `In Progress` information.
4. Record unresolved issues.
5. Update `Next` with any remaining work.
6. Ensure another agent can continue without access to the previous conversation.

## Project-Specific Rules

Add project-specific instructions below this section.

Keep permanent project rules here. Do not put temporary task progress here; temporary state belongs in `HANDOFF.md`.

### Stack

<!-- Add project stack here. -->

### Commands

<!--
Dev:
Test:
Lint:
Typecheck:
Build:
-->

### Architecture

<!-- Add project-specific architecture rules here. -->

### Important Project Rules

<!-- Add permanent project-specific restrictions or requirements here. -->
