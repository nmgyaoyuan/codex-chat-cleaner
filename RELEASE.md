# Release preparation

## Confirmed metadata

- Publisher ID: yuanyao
- Author: yuan yao
- Display name: Codex Chat Cleaner
- Version: 0.1.2
- License: MIT
- Marketplace description and documentation: English
- Repository: https://github.com/nmgyaoyuan/codex-chat-cleaner
- Issue tracker: https://github.com/nmgyaoyuan/codex-chat-cleaner/issues
- UI: English and Chinese, based on the VS Code display language
- Restart notice: retain the existing system-restart hint in both languages, as confirmed by the author.
- Icon: media/codex-history-delete.png, selected and confirmed by the author

## Validation still required

- [ ] Install the packaged VSIX in a normal VS Code window.
- [ ] Test disposable archived and unarchived chats, selection, cancellation and actual deletion.
- [ ] Verify partial failures, timeout handling and automatic list updates.
- [ ] Check English and Chinese, light and dark themes, and docking.
- [ ] Verify official Codex history after restart. An operating-system restart has not been established as necessary, although the requested UI advises it.
- [x] Publisher yuanyao exists and publishing permission is confirmed by the author.

Minimum supported desktop VS Code: 1.133.0 (engines.vscode: ^1.133.0). Interactive operation on 1.133.0 has not yet been verified. Historical development baseline: Windows, VS Code 1.147.0, official Codex extension 26.1120.50957. Other platforms, remote workspaces and older Codex versions are not yet verified. Codex must support thread/delete.

## Package and publish manually

1. Run npm run check and npm run release:check.
2. Install the packaging tool: npm install --save-dev @vscode/vsce.
3. Run npx vsce ls and review the packaged file list.
4. Run npx vsce package --allow-missing-repository.
5. Install and test the VSIX before publishing.
6. Sign in at https://marketplace.visualstudio.com/manage using an account authorized for publisher yuanyao, then upload the VSIX.

No Marketplace upload has been performed. Do not store publishing credentials in this project.

## User-supplied screenshots

The author supplied three real screenshots showing the Codex panel, the History view and deletion confirmation. These are authentic captures, not generated mockups. The screenshots use the Chinese UI; all written Marketplace documentation remains English. The three original PNGs are saved in media/screenshots and embedded in README.

## Packaging and lifecycle test results — 2026-11-27

- npm run check: passed.
- npm run release:check: passed.
- vsce package --allow-missing-repository: passed; preliminary VSIX generated.
- Isolated CLI install: passed.
- Installed identifier/version: yuanyao.codex-project-history-delete@0.1.0.
- Isolated CLI uninstall: passed; subsequent extension list is empty.
- Original screenshot PNGs recovered from this conversation, saved in media/screenshots and embedded in README. Repackaged VSIX contains all three images.
- Lifecycle checks do not establish actual deletion behavior or full interactive UI compatibility.

## Screenshot-complete package verification

The updated 0.1.0 VSIX includes all three screenshot files and the corresponding README links. Isolated installation and version identification passed; isolated uninstall passed and the subsequent extension list was empty. Packaging uses --allow-missing-repository --no-rewrite-relative-links. Public Marketplace image hosting remains a separate publishing task because no repository or public image base URL has been provided. CLI lifecycle verification does not replace interactive or destructive-operation tests.

## Public repository

The author authorized a public source repository and publication of the supplied screenshots. README screenshot URLs use raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/. Packaging now uses the public repository metadata.
