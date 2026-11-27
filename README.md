# Codex Chat Cleaner

Manage and permanently delete only Codex chats associated with the current VS Code project, including archived and unarchived chats. This extension does not delete your entire Codex chat history or chats belonging to other projects.

**This is an independent extension, not an official OpenAI product. Deletion is irreversible.**

## Features

- A dockable History view in the secondary sidebar, without taking focus at startup.
- Automatically available when the official Codex extension (`openai.chatgpt`) is activated.
- Current-project history with Archived, Unarchived and All filters.
- Individual selection and select all within the current filter.
- A custom confirmation dialog before permanent deletion through Codex app-server `thread/delete`.
- Automatic list updates while the view is visible (approximately every three seconds, plus response time).
- English and Chinese UI based on the VS Code display language, with theme-aware controls.

## How it runs with Codex

Codex Chat Cleaner monitors the activation state of the official Codex extension (`openai.chatgpt`). Once Codex is activated, the History view becomes available automatically; no separate launch is required. If Codex is not installed or has not been activated, the view stays hidden. The extension does not activate Codex itself, open its own view automatically, or take focus away from your current panel.

Open History when you need it. While the view is visible, it automatically checks for changes to chats associated with the current project approximately every three seconds, plus server response time. Closing the Codex panel is not the same as deactivating the Codex extension; History remains available while the extension is still active.

## Screenshots

Real screenshots of the extension running in VS Code. The screenshots show the Chinese UI; the extension also supports English automatically.

### Alongside Codex

![Codex panel alongside the History tab](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/codex-panel.png)

### Current-project history

![Current-project History view with filtering, selection and delete controls](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/history-view.png)

### Permanent deletion confirmation

![Confirmation dialog before permanently deleting selected project chats](https://raw.githubusercontent.com/nmgyaoyuan/codex-chat-cleaner/main/media/screenshots/delete-confirmation.png)

## Requirements

- Desktop VS Code 1.147.0 or later (the currently verified development baseline).
- The official Codex extension installed and activated.
- A Codex executable supporting `thread/list` and `thread/delete`, using the same Codex data directory and account environment as the official extension.

The implementation was developed on Windows. macOS, Linux and remote workspaces have not yet been validated. Browser-only VS Code is not supported.

## Usage

1. Open your project and activate the official Codex extension.
2. Open **History** in the secondary sidebar, or run **History** from the Command Palette. The extension does not automatically switch the active view.
3. Use the filter icon to choose All, Archived or Unarchived.
4. Select records using the checkboxes on the right, or use the select-all icon.
5. Click the delete icon and review the record count and irreversible-deletion warning. Confirm to delete, or cancel / close the confirmation tab to leave records unchanged.

Long titles are truncated with an ellipsis; hover to see the full title. Move the view using VS Code's standard docking controls. Its default secondary sidebar is on the opposite side of the primary sidebar.

## Project scope and limitations

The current project is the folder containing the active editor, falling back to the first workspace folder. The server matches the session working directory exactly; sessions created in subdirectories or under different path spellings may not be included. Filters cover the server's interactive chat sources, not every possible internal agent session.

Deletion updates this extension's list. **The official Codex extension may continue showing cached records until it is restarted.** The interface advises restarting the system; restarting the entire operating system has not been established as a technical requirement. This extension does not reload other Webviews or restart VS Code automatically.

A timeout can leave the deletion outcome unknown. Wait for the list to update and verify before retrying. Batch deletion is sequential and can partially succeed.

## Settings

`codexHistory.executablePath`: optional absolute path to Codex. If empty, the extension first looks inside the official Codex extension and then falls back to `codex` on PATH. This does not change the data directory; ensure the extension host uses the intended `CODEX_HOME` environment.

## Data handling

The extension reads local session metadata through Codex app-server and sends selected session IDs to its deletion API. It does not directly edit session files or databases and does not implement its own telemetry or upload service. Codex app-server retains its own configuration and behavior.

## Install from VSIX

Run **Extensions: Install from VSIX...**, choose the package, and reload if prompted.
