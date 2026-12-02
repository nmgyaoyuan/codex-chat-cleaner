# Codex Chat Cleaner

Manage and permanently delete selected Codex chats, including archived and unarchived chats. Choose Current project (the default) or All projects to browse chats across projects.

**This is an independent extension, not an official OpenAI product. Deletion is irreversible.**

## Features

- A dockable History view in the secondary sidebar, without taking focus at startup.
- Automatically available when the official Codex extension (`openai.chatgpt`) is activated.
- Two toolbar dropdowns, placed after Delete: status (All, Archived, Unarchived), then scope (Current project by default, or All projects).
- Both dropdowns adapt to the selected label and automatically use English or Chinese based on the VS Code display language.
- All history is available even without an open project folder; internal subagent sessions such as Guardian review are excluded.
- Archived, Unarchived and All status filters work within either scope.
- Individual selection and select all within the current filter.
- A custom confirmation dialog before permanent deletion through Codex app-server `thread/delete`.
- Automatic list updates while the view is visible (approximately every three seconds, plus response time).
- English and Chinese UI based on the VS Code display language, with theme-aware controls.

## How it runs with Codex

Codex Chat Cleaner monitors the activation state of the official Codex extension (`openai.chatgpt`). Once Codex is activated, the History view becomes available automatically; no separate launch is required. If Codex is not installed or has not been activated, the view stays hidden. The extension does not activate Codex itself, open its own view automatically, or take focus away from your current panel.

Open History when you need it. While Codex is active, it automatically checks for changes to chats in the selected scope approximately every three seconds, plus server response time. Closing the Codex panel is not the same as deactivating the Codex extension; History remains available while the extension is still active.

## Screenshots

Real screenshots of the extension running in VS Code. The screenshots show the Chinese UI; the extension also supports English automatically.

### Alongside Codex

![Codex panel alongside the History tab](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/codex-panel.png)

### History scope and filters

![History view showing All projects scope with filtering, selection and delete controls](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/history-view.png)

### Permanent deletion confirmation

![Confirmation dialog before permanently deleting selected project chats](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/delete-confirmation.png)

## Requirements

- Desktop VS Code 1.133.0 or later (`engines.vscode: ^1.133.0`).
- The official Codex extension installed and activated.
- A Codex executable supporting `thread/list` and `thread/delete`, using the same Codex data directory and account environment as the official extension.

Version 0.1.2 lowers the installation requirement from VS Code 1.147.0 to 1.133.0. Interactive operation on VS Code 1.133.0 has not yet been verified.

The implementation was developed on Windows. macOS, Linux and remote workspaces have not yet been validated. Browser-only VS Code is not supported.

## Usage

1. Activate the official Codex extension. Open a project folder to use Current project scope, or select All projects to browse without a project.
2. Open **History** in the secondary sidebar, or run **History** from the Command Palette. The extension does not automatically switch the active view.
   Use the refresh icon to immediately recheck history and busy status; automatic polling continues in the background.

3. Use the dropdown at the right of the toolbar to choose Current project or All projects. Changing either dropdown clears the selection. Use the status dropdown immediately to its left to choose All, Archived or Unarchived within that scope.
4. Select records using the checkboxes on the right, or use the select-all icon.
5. Click the delete icon and review the record count and irreversible-deletion warning. Confirm to delete, or cancel / close the confirmation tab to leave records unchanged.

Long titles are truncated with an ellipsis; hover to see the full title. Move the view using VS Code's standard docking controls. Its default secondary sidebar is on the opposite side of the primary sidebar.

## Project scope and limitations

All projects scope queries ordinary Codex chat sources across projects without a working-directory filter. It excludes internal subagent sessions, including Guardian review. Busy chats remain temporarily hidden in both scopes.

The current project is the folder containing the active editor, falling back to the first workspace folder. The server matches the session working directory exactly; sessions created in subdirectories or under different path spellings may not be included. Filters cover the server's interactive chat sources, not every possible internal agent session.

Deletion updates this extension's list. **The official Codex extension may continue showing cached records until it is restarted.** Codex may synchronize automatically after a delay. The interface notes that a system restart may be needed if it does not; restarting the operating system is not a confirmed universal requirement. This extension does not reload other Webviews or restart VS Code automatically.

A timeout can leave the deletion outcome unknown. Wait for the list to update and verify before retrying. Batch deletion is sequential and can partially succeed.

## Busy chats and deletion failures

When records are temporarily hidden, the extension displays **“N chats are still in use by Codex and temporarily hidden. They will appear automatically when released.”** Here, **N** is the number of hidden chats. In the Chinese UI, the equivalent message is “N 条聊天记录仍被 Codex 占用，暂时隐藏；释放后自动显示。” This includes newly created chats that Codex still holds open. It does not mean those records were deleted or that refresh failed. Automatic polling and the refresh icon recheck their status; released records return to the list automatically.

A chat may still have an active writer even when it is not generating a reply. It is not necessarily the latest chat. Closing its tab does not guarantee Codex has unloaded the session.

The extension combines runtime status returned by Codex with Windows writer-lock detection. Chats reported as active or writer-locked are hidden. While Codex is active, checks repeat approximately every three seconds plus query time; chats reappear once no longer reported busy. A status message shows how many chats are temporarily hidden, including newly created chats still held by Codex.

Windows lock detection briefly probes operating-system locks on existing files under CODEX_HOME/thread-writer-locks. It does not modify chat history. Lock-file existence alone does not imply occupancy. This depends on Codex internal storage and is not a stable public API. Other platforms use runtime status and deletion-time rejection only. A separate app-server cannot observe every runtime state of the official extension.

A selected chat can become busy before deletion. The deletion API is the final authority. Each selected chat is attempted; individual failures do not stop the batch. After all attempts, a dialog lists failed titles and groups identical reasons with their affected-record counts only if any deletion failed. No result dialog is shown when all selected chats are deleted successfully. Failed records remain visible, including active-writer failures, for inspection and manual retry. They intentionally bypass busy-record hiding for that view session. The result remains in the view until another deletion or project change.

Finish or stop busy conversations and let Codex release them; restart the relevant Codex/VS Code instance if needed. Do not remove lock files manually. No forced deletion or automatic deletion retry is performed. A timeout can leave the outcome unknown.


## Settings

`codexHistory.executablePath`: optional absolute path to Codex. If empty, the extension first looks inside the official Codex extension and then falls back to `codex` on PATH. This does not change the data directory; ensure the extension host uses the intended `CODEX_HOME` environment.

## Data handling

The extension reads local session metadata through Codex app-server and sends selected session IDs to its deletion API. It does not directly edit session files or databases and does not implement its own telemetry or upload service. Codex app-server retains its own configuration and behavior.

## Install from VSIX

Run **Extensions: Install from VSIX...**, choose the package, and reload if prompted.
