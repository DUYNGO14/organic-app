---
description: Build this iOS app and put it on a Cabano cloud iPhone, then share the link
argument-hint: "[instance id, e.g. prv_1a2b3c4d]"
allowed-tools: Bash(npx -y cabano:*)
---

Put the iOS app in this project on a Cabano cloud iPhone and give me the share link.

Instance: $ARGUMENTS

1. If an instance id (`prv_…`) is given above, use it. Otherwise reuse the instance you used for this app earlier in this conversation, or find this app's instance with `npx -y cabano list --json` (match the app name or bundle id). If there is none, share without `--preview` to create one.
2. Run `npx -y cabano share --preview <id> --json` from the app's folder (drop `--preview` when creating a new one). Add `--scheme <name>` if the wrong scheme gets built, and `--configuration Release` for React Native / Expo apps.
3. If the build fails, read the xcodebuild errors, fix the code, and run the same command again until the app is running. If it reports no API key or `out_of_credits`, stop and tell me.
4. Reply with the `share_url` and the instance id.
