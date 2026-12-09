(function () {
  "use strict";

  const DEFAULTS = {
    enabled: true,
    wallpaper: "welcome",
    funnyCaptions: true,
    statusMascot: true,
    animations: true
  };

  const els = {
    enabled: document.getElementById("opt-enabled"),
    funnyCaptions: document.getElementById("opt-captions"),
    statusMascot: document.getElementById("opt-mascot"),
    animations: document.getElementById("opt-animations"),
    restore: document.getElementById("btn-restore")
  };

  function applyUI(s) {
    els.enabled.checked = Boolean(s.enabled);
    els.funnyCaptions.checked = Boolean(s.funnyCaptions);
    els.statusMascot.checked = Boolean(s.statusMascot);
    els.animations.checked = Boolean(s.animations);
  }

  function broadcastPatch(patch) {
    chrome.storage.local.get(["animeThemeSettings"], (res) => {
      const next = { ...DEFAULTS, ...(res.animeThemeSettings || {}), ...patch };
      chrome.storage.local.set({ animeThemeSettings: next });
      applyUI(next);
      if ("enabled" in patch || "syncWindowTheme" in patch) {
        chrome.runtime.sendMessage(
          { type: "ANIME_THEME_SYNC_WINDOW_THEME", enabled: Boolean(next.enabled && next.syncWindowTheme !== false) },
          () => void chrome.runtime.lastError
        );
      }
    });
    chrome.tabs.query({}, (tabs) => {
      for (const t of tabs) {
        if (t.id && t.url && (t.url.startsWith("chrome://doubao-") || t.url.startsWith("doubao://") || t.url.includes("doubao.com"))) {
          chrome.tabs.sendMessage(t.id, { type: "ANIME_THEME_UPDATE", patch }, () => void chrome.runtime.lastError);
        }
      }
    });
  }

  chrome.storage.local.get(["animeThemeSettings"], (res) => {
    applyUI({ ...DEFAULTS, ...(res.animeThemeSettings || {}) });
  });

  els.enabled.addEventListener("change", () => broadcastPatch({ enabled: els.enabled.checked }));
  els.funnyCaptions.addEventListener("change", () => broadcastPatch({ funnyCaptions: els.funnyCaptions.checked }));
  els.statusMascot.addEventListener("change", () => broadcastPatch({ statusMascot: els.statusMascot.checked }));
  els.animations.addEventListener("change", () => broadcastPatch({ animations: els.animations.checked }));
  els.restore.addEventListener("click", () => broadcastPatch({ enabled: false }));
})();
