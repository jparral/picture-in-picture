// Copyright 2018 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

const AUTO_PIP_MENU_ID = "autoPip";
const AUTO_PIP_SCRIPT_ID = "autoPip";
const AUTO_PIP_PERMISSION = { origins: ["<all_urls>"] };
const AUTO_PIP_DEFAULT = false;

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) {
    return;
  }

  const hasAllFramesPermission = await requestAllFramesPermissionFromUserGesture();
  const handled = await togglePictureInPicture(tab.id, hasAllFramesPermission);

  if (!handled && !hasAllFramesPermission) {
    console.warn("Picture-in-Picture needs optional host access for videos inside third-party frames.");
  }
});

async function togglePictureInPicture(tabId, allFrames) {
  try {
    const results = await executePictureInPictureScript(tabId, allFrames);
    return results.some(({ result }) => {
      return result?.status === "entered" || result?.status === "exited";
    });
  } catch (error) {
    console.warn("Picture-in-Picture is not available on this page:", error);
    return false;
  }
}

function executePictureInPictureScript(tabId, allFrames) {
  return chrome.scripting.executeScript({
    target: { tabId, allFrames },
    files: ["contentScriptUtils.js", "script.js"],
  });
}

chrome.runtime.onInstalled.addListener(initialize);
chrome.runtime.onStartup.addListener(initialize);

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== AUTO_PIP_MENU_ID) {
    return;
  }

  await setAutoPip(Boolean(info.checked));
});

async function initialize() {
  const settings = await chrome.storage.local.get({ autoPip: AUTO_PIP_DEFAULT });
  const hasAutoPipPermission = await chrome.permissions.contains(AUTO_PIP_PERMISSION);
  const autoPip = settings.autoPip && hasAutoPipPermission;

  if (settings.autoPip !== autoPip) {
    await chrome.storage.local.set({ autoPip });
  }

  await chrome.action.setBadgeBackgroundColor({ color: "#4285F4" });
  if (chrome.action.setBadgeTextColor) {
    await chrome.action.setBadgeTextColor({ color: "#fff" });
  }
  await recreateContextMenu(autoPip);
  await updateContentScripts(autoPip);
}

async function recreateContextMenu(autoPip) {
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({
    id: AUTO_PIP_MENU_ID,
    contexts: ["action"],
    title: "Automatic picture-in-picture",
    type: "checkbox",
    checked: autoPip,
  });
}

async function setAutoPip(autoPip) {
  const enabled = autoPip && await ensureAutoPipPermission();

  if (!enabled) {
    await chrome.permissions.remove(AUTO_PIP_PERMISSION);
  }

  await chrome.storage.local.set({ autoPip: enabled });
  await recreateContextMenu(enabled);
  await updateContentScripts(enabled);
}

async function ensureAutoPipPermission() {
  if (await chrome.permissions.contains(AUTO_PIP_PERMISSION)) {
    return true;
  }

  return requestAllFramesPermissionFromUserGesture();
}

async function requestAllFramesPermissionFromUserGesture() {
  try {
    return await chrome.permissions.request(AUTO_PIP_PERMISSION);
  } catch (error) {
    console.warn("Picture-in-Picture permission request failed:", error);
    return false;
  }
}

async function updateContentScripts(autoPip) {
  await chrome.action.setTitle({
    title: `Automatic picture-in-picture (${autoPip ? "on" : "off"})`,
  });
  await chrome.action.setBadgeText({ text: autoPip ? "AUTO" : "" });

  try {
    await chrome.scripting.unregisterContentScripts({ ids: [AUTO_PIP_SCRIPT_ID] });
  } catch (error) {
    // Ignore the expected error when no dynamic script is registered yet.
  }

  if (!autoPip) {
    return;
  }

  try {
    await chrome.scripting.registerContentScripts([{
      id: AUTO_PIP_SCRIPT_ID,
      js: ["contentScriptUtils.js", "autoPip.js"],
      matches: ["<all_urls>"],
      runAt: "document_start",
      allFrames: true,
    }]);
  } catch (error) {
    console.warn("Automatic Picture-in-Picture content script registration failed:", error);
    await chrome.storage.local.set({ autoPip: false });
    await recreateContextMenu(false);
    await chrome.action.setBadgeText({ text: "" });
  }
}
