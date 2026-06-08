# Universal Picture-in-Picture

Universal Picture-in-Picture is a Manifest V3 Chrome extension that activates Picture-in-Picture mode for the most relevant video on the current page.

Programmer: @jparral https://feolandia.com.ar/

## Features

- Click the extension action or press `Alt+P` to toggle Picture-in-Picture for the largest playable video on the active tab.
- Optional automatic Picture-in-Picture mode can be enabled from the extension action context menu.
- Automatic mode is off by default and requests broad host access only when the user enables it.
- Third-party embedded players may request optional host access on first use so the extension can reach the video inside the iframe.

## Chrome Web Store Readiness

- Uses Manifest V3.
- Uses `activeTab` for the manual action instead of mandatory broad host permissions.
- Declares `<all_urls>` as an optional host permission for automatic mode and third-party embedded players.
- Does not collect, transmit, sell, or share user data.
- Does not load or execute remotely hosted code.

## Local Testing

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose Load unpacked.
4. Select this project folder.
5. Test the action button and `Alt+P` on pages with HTML5 video.

## Packaging

Create a ZIP file with `manifest.json` at the package root and include the scripts, `assets/`, `README.md`, and `LICENSE`.

## License

This project includes code under the Apache License 2.0. See `LICENSE`.
