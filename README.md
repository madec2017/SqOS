# SqOS

SqOS is a small browser-based desktop environment.

## Taskbar

Open the sliders button in the desktop header to customize the taskbar. Choose the **Windows 10** rail or the **macOS** dock, select an edge or any of its corners, and adjust its size from 70% to 150%. Select **Detach** or drag the grip at the end of the taskbar to move it freely; choose an anchor and attach again to snap it back. Preferences are stored locally in the browser.

The taskbar adapts to narrow screens and supports keyboard movement: focus the grip, press Enter or Space to detach, then use the arrow keys (hold Shift for larger steps).

## Run locally

This is a static site. Serve the repository directory with any static file server, for example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in a modern browser. The chat feature uses the Firebase project configured in `src/index.js`.

## Current fixes

The updated desktop repairs malformed page structure and DOM lookups, preserves the chosen username, makes window dragging use per-window pointer handlers, fixes terminal clearing and whitespace parsing, disables the destructive terminal crash command, and prevents chat windows from clearing one another's listeners.
