---
description: Fix the open reviewer comments on a Cabano preview and ship the fix to the same link
argument-hint: "[instance id, e.g. prv_1a2b3c4d]"
allowed-tools: Bash(npx -y cabano:*)
---

Work through the reviewer feedback on this app's Cabano preview.

Instance: $ARGUMENTS

1. Use the instance id above, or the one used for this app earlier in this conversation, or find it with `npx -y cabano list --json`.
2. Get the open comments: `npx -y cabano feedback <id> --json`. Each has a `body`, an optional pinned position (`x`, `y` as 0–1 fractions of the screen from the top-left), and the build it was left on; comments on older builds may already be fixed.
3. Make the changes in the code. If a comment is unclear or you disagree with it, leave it open and tell me why.
4. Ship once to the same link: `npx -y cabano share --preview <id> --json` (fix build errors and rerun until it's running).
5. Resolve each comment you addressed with a short note: `npx -y cabano resolve <id> <comment-id> --note "what changed"`.
6. Reply with what you changed, what you left open, and the share link.
