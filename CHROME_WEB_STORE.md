# Chrome Web Store Submission Notes

Programmer: @jparral https://feolandia.com.ar/

## Single Purpose

Activate Picture-in-Picture for web videos so users can continue watching a video while browsing or using other applications.

## Permission Justifications

- `activeTab`: lets the manual action run only on the tab the user explicitly selected.
- `scripting`: injects the local Picture-in-Picture scripts into the active tab or, when automatic mode is enabled, eligible web pages.
- `storage`: saves whether automatic Picture-in-Picture is enabled.
- `contextMenus`: adds the action-menu toggle for automatic Picture-in-Picture.
- Optional host permission `<all_urls>`: required only when the user enables automatic mode, because Chrome must register a content script across supported web pages.

## Privacy

The extension does not collect, store, transmit, sell, or share personal data. The only stored value is the local automatic Picture-in-Picture preference.

## Remote Code

No remotely hosted code is loaded or executed. All extension code is packaged locally.

## Reviewer Test Instructions

1. Load the extension in Chrome.
2. Open a page with an HTML5 video.
3. Click the extension action or press `Alt+P`.
4. Confirm Picture-in-Picture opens for the visible video.
5. Click the extension action again or close the Picture-in-Picture window to exit.
6. Right-click the extension action and enable automatic Picture-in-Picture.
7. Grant the optional host permission when prompted.
8. Confirm automatic mode is reflected by the `AUTO` badge and remains configurable from the same menu.
