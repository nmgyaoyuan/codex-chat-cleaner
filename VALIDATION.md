# Validation report — 2026-11-27

Artifact: Codex Chat Cleaner-0.1.0.vsix.

## Passed

- VSIX display name, publisher and version match release metadata.
- README, MIT license, selected icon and all three screenshots are included.
- Local test data, debug logs, schema cache and node_modules are absent from VSIX.
- Installation into isolated user-data and extension directories succeeds.
- Installed identifier: yuanyao.codex-project-history-delete@0.1.0.
- Uninstall succeeds and the subsequent isolated extension list is empty.
- 10 automated scenarios run in English and Chinese (20 passing scenarios total): project-scoped archived/unarchived queries; filtering and select-all; cancel without deletion; project change during confirmation; partial deletion failure; duplicate pagination cursor; inactive Codex; empty workspace; no automatic focus/reload; localized strings and webview script syntax.

Run automated scenarios with node scripts/verify.cjs en and node scripts/verify.cjs zh-cn.

## Not established by these checks

- Actual deletion against a live Codex app-server. Automated scenarios use a simulated service and do not touch user chats.
- Interactive UI operation inside the installed production extension host, including keyboard focus, docking, themes and confirmation layout.
- Restart synchronization of the official Codex list.
- macOS, Linux, remote hosts and older VS Code/Codex versions.

These results establish package lifecycle and simulated behavior, not complete release acceptance. Marketplace publication has not been performed.

## Live Codex check — 2026-11-27

User authorized three disposable chats in BackendTest. The real app-server returned exactly those three unarchived records. Cancellation passed: all three remained. A single-delete attempt on the `2+1` chat was rejected by Codex with `already has an active writer`; the subsequent project query still returned all three. No file deletion or process termination was used. Single/batch success and official-list restart synchronization remain unverified until the official Codex writer releases these test sessions.

The live harness invokes the plugin's deletion controller and actual app-server client with a simulated confirmation response. It does not constitute an interactive click test of the confirmation Webview.

## Updated combined-strategy verification

- Runtime status plus Windows OS writer-lock checks are used before listing. Failed deletions remain visible as an intentional exception.
- English and Chinese regression suites: 12 scenarios each, all passing.
- The three authorized BackendTest test chats became available after their writers released them. Live controller/API test: cancellation preserved all selected records; subsequent confirmed batch deletion removed all three; a full archived/unarchived inventory confirmed every other pre-existing, unselected record remained present.
- Confirmation and result dialogs were simulated by the harness; this does not certify their interactive rendering. No user chats outside the three authorized IDs were deleted.
- Updated Codex Chat Cleaner-0.1.0.vsix packaged successfully. Extension development window reopened for interactive checks.

## Latest live follow-up

The two explicitly authorized arithmetic test chats were verified against the live Codex app-server: cancellation preserved both, then confirmed batch deletion removed both with zero failures. All other pre-existing chats were retained. The harness supplied confirmation responses; interactive Webview confirmation remains a separate manual check. Current automated suite: 13 scenarios per language, 26 passing total. Latest VSIX was generated from current source after syntax and release metadata checks.

## 0.1.2 compatibility update ? 2026-12-02

- Minimum desktop VS Code requirement: 1.133.0 (^1.133.0).
- Syntax and release metadata checks, plus 14 simulated scenarios per language (English, Simplified Chinese and Traditional Chinese), pass.
- These checks do not establish interactive compatibility on VS Code 1.133.0.
