---
name: cabano
description: Share a live, tappable iOS Simulator build of the app in this repo as a browser link with Cabano, update that link with new builds, and read and resolve reviewer comments left on it. Use when the user asks to share, preview, demo, or send their iOS / SwiftUI / React Native / Expo app to someone, to "put it on a cloud iPhone" or "on the Cabano device", or to check, fix, and resolve feedback from reviewers.
---

# Cabano: live iPhone links for this app

Cabano builds the app for the iOS Simulator, uploads only the compiled `.app`, and runs it on a cloud iPhone that anyone can open in a browser and tap through. Reviewers pin comments on the screen; you read them, fix the code, and ship the next build to the same link.

Prefer the `cabano` MCP tools (`share_app`, `get_feedback`, `resolve_feedback`, `list_previews`, `stop_preview`) when they're available. Otherwise use the CLI below — always with `--json` so the output is parseable.

## Before the first share

- Check the key: `npx -y cabano whoami --json`. If it fails with "No API key", ask the user for a key from https://cabano.app/console/api-keys and run `npx -y cabano login <key>`. Never invent or print a key.
- No Xcode here (Windows, Linux, a cloud sandbox)? Add `--remote` to build on Cabano's Mac — it's automatic when Xcode isn't installed. Only files git tracks (or would track) are uploaded. Supports native Xcode, React Native, and Expo projects (including managed Expo).

## Share or update

- First share of this app: `npx -y cabano share --json` from the app's folder. It finds the `.xcworkspace` / `.xcodeproj` (including Expo/React Native `ios/`), builds for the Simulator, uploads, and waits until it's live. Report the `share_url` to the user.
- **Every later share of the same app: reuse the link.** Run `npx -y cabano share --preview <id> --json` with the preview `id` from the first share (or from `npx -y cabano list --json`). This installs the new build on the already-running device, keeps the URL, and keeps reviewers' comments. Don't create a new preview for each change unless the user asks for a separate link.
- If the user gave you a preview id or a "device" from the Cabano console, always pass it as `--preview <id>`.
- Pick the scheme with `--scheme <name>` when auto-detection chooses wrong; pass `--workspace` / `--project` when there are several.

## When something fails

- **Build errors**: the output includes the xcodebuild errors (with `--json`: `status: "build_failed"` and `error`). The previous build keeps running on the device. Fix the code and run the exact same command again. Re-run with `--verbose` if the error is unclear. Keep going until the app is live or you need the user's input.
- **"device build"**: the `.app` was built for iphoneos. Build with `-sdk iphonesimulator` (or just share the project folder and let the CLI build it).
- **React Native / Expo shows a red "could not connect to development server" screen**: Debug builds load JavaScript from Metro on this machine. Share with `--configuration Release` so the bundle is embedded.
- **The app can't reach its API**: `localhost` / `127.0.0.1` on this machine isn't reachable from the cloud simulator. Point the build at a staging/public API URL.
- **`out_of_credits`**: tell the user; they can add credits at https://cabano.app/pricing. Don't retry in a loop.
- **"waiting for a free simulator"**: capacity is busy; the preview starts automatically. Share the link anyway — it opens once a device is free.

## The review loop

1. `npx -y cabano feedback <id> --json` lists open comments. Each has a `body`, an optional pinned position (`x`, `y` as 0–1 fractions of the screen from the top-left — use them to find the element on that screen), and the `build` it was left on (`current: false` means an older build; check whether it still applies).
2. Make the changes in the code.
3. Ship them to the same link: `npx -y cabano share --preview <id> --json`.
4. Resolve each addressed comment with a one-line note: `npx -y cabano resolve <id> <comment-id> --note "Moved the button above the fold"`. Leave comments you didn't address open and tell the user why.

## Good to know

- Previews sleep after a few idle minutes and wake when the link is opened; each preview runs on its own fresh simulator, so no app data carries over between wakes.
- Simulator limits apply: push notifications, Apple Pay, the camera, and Sign in with Apple behave as in any iOS Simulator.
- Running simulators use account credits (about 0.5 a minute). Stop a preview you no longer need with `npx -y cabano stop <id>`.
- Full reference: https://cabano.app/docs/cloud
