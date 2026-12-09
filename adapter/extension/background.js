/**
 * Background Service Worker for 暖阳糖果 · 豆包日漫主题 (Doubao Sunny Candy Theme v1.2.1).
 * 1. Injects theme styles into open Doubao web tabs.
 * 2. Binds the companion Chromium window-frame theme ("窗口顶栏主题") via chrome.management
 *    so toggling the anime theme ON/OFF automatically toggles the native window top bar too!
 */
const DOUBAO_PATTERNS = [
  /^chrome:\/\/doubao-(?:chat|office|home|launcher|settings|side-panel|agent-task)\//i,
  /^doubao:\/\/doubao-(?:chat|office|home|launcher|settings|side-panel|agent-task)\//i,
  /^chrome:\/\/doubaowork-(?:chat|launcher)\//i,
  /^doubao:\/\/doubaowork-(?:chat|launcher)\//i,
  /^chrome:\/\/dola-chat\//i,
  /^https:\/\/(?:www\.)?doubao\.com\//i
];

function isTargetUrl(url) {
  if (!url || url.includes("/cross-site-support")) return false;
  return DOUBAO_PATTERNS.some((re) => re.test(url));
}

async function findWindowThemeExtension() {
  if (!chrome.management || typeof chrome.management.getAll !== "function") return null;
  try {
    const all = await chrome.management.getAll();
    return (
      all.find((item) => item.type === "theme" && /暖阳糖果|豆包.*日漫|doubao.*anime|sunny.*candy/i.test(item.name || "")) ||
      all.find((item) => item.type === "theme") ||
      null
    );
  } catch {
    return null;
  }
}

async function syncWindowTheme(shouldEnable) {
  const themeExt = await findWindowThemeExtension();
  if (!themeExt) return { installed: false, enabled: false };
  try {
    if (Boolean(themeExt.enabled) !== Boolean(shouldEnable)) {
      await chrome.management.setEnabled(themeExt.id, Boolean(shouldEnable));
    }
    return { installed: true, enabled: Boolean(shouldEnable), name: themeExt.name };
  } catch (err) {
    return { installed: true, enabled: Boolean(themeExt.enabled), error: String(err && err.message || err) };
  }
}

async function injectIntoTab(tabId) {
  try {
    const [check] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => Boolean(window.__DOUBAO_ANIME_THEME_ENGINE__)
    });
    if (check && check.result) return;

    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ["theme/tokens.css", "theme/doubao-anime.css"]
    });
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["theme/theme-engine.js"]
    });
  } catch {
    // Ignore closed or restricted tabs
  }
}

async function scanOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.id && isTargetUrl(tab.url)) {
        await injectIntoTab(tab.id);
      }
    }
  } catch {}
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return;
  if (msg.type === "ANIME_THEME_SYNC_WINDOW_THEME") {
    syncWindowTheme(Boolean(msg.enabled)).then(sendResponse);
    return true;
  }
  if (msg.type === "ANIME_THEME_GET_WINDOW_THEME_STATUS") {
    findWindowThemeExtension().then((ext) => {
      sendResponse({ installed: Boolean(ext), enabled: Boolean(ext && ext.enabled) });
    });
    return true;
  }
});

chrome.runtime.onInstalled.addListener(scanOpenTabs);
chrome.runtime.onStartup.addListener(scanOpenTabs);
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if ((changeInfo.status === "loading" || changeInfo.status === "complete") && isTargetUrl(tab && tab.url)) {
    injectIntoTab(tabId);
  }
});
