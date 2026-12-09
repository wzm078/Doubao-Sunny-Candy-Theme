/**
 * 暖阳糖果 · 豆包日漫主题（Doubao Sunny Candy Theme）Runtime Engine (v1.2.1)
 * - HD Wallpapers (8 sets) + Real 8-Frame WebP Animations with static fallback.
 * - Window Top Bar Binding (in-app header + Chromium outer window-theme sync via chrome.management).
 * - Customizable Funny Decorative Captions with real-time live update & manual state preview.
 * - 100% pure DOM APIs (Trusted-Types & CSP safe, zero innerHTML).
 * - Zero tampering with network requests, auth tokens, cookies, or AI output.
 */
(function () {
  "use strict";

  if (window.__DOUBAO_ANIME_THEME_ENGINE__) return;
  window.__DOUBAO_ANIME_THEME_ENGINE__ = true;

  const STORAGE_KEY = "doubao_anime_theme_settings_v1";

  const WALLPAPERS = [
    { id: "welcome", label: "暖阳大笑（主视觉）", file: "backgrounds/welcome.png", pos: "center 10%" },
    { id: "sleep_wide", label: "趴猫摸鱼", file: "backgrounds/sleep_wide.png", pos: "center 16%" },
    { id: "sky_wide", label: "蓝天大笑", file: "backgrounds/sky_wide.png", pos: "center 14%" },
    { id: "sparkler", label: "夏夜烟花", file: "backgrounds/sparkler.png", pos: "center 16%" },
    { id: "sakura", label: "樱花微风", file: "backgrounds/sakura.png", pos: "center 16%" },
    { id: "night_desk", label: "深夜伏案", file: "backgrounds/night_desk.png", pos: "center 18%" },
    { id: "sunset", label: "晚霞背影", file: "backgrounds/sunset.png", pos: "center 18%" },
    { id: "plain", label: "纯净奶油", file: "backgrounds/chat_plain.png", pos: "center center" }
  ];

  const CHAT_WALLPAPERS = [
    { id: "plain", label: "奶油渐变" },
    { id: "sakura", label: "窗边樱雨", file: "backgrounds/chat_sakura.webp" },
    { id: "study", label: "午后猫窗", file: "backgrounds/chat_study.webp" },
    { id: "twilight", label: "淡紫小夜曲", file: "backgrounds/chat_twilight.webp" }
  ];
  const CHAT_IMAGE_KEY = "doubaoAnimeChatWallpaperImage";

  function isChatImage(value) {
    return typeof value === "string" && /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(value);
  }

  async function loadCustomChatImage() {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      return new Promise((resolve) => chrome.storage.local.get(CHAT_IMAGE_KEY, (result) => {
        resolve(chrome.runtime?.lastError ? null : result[CHAT_IMAGE_KEY]);
      }));
    }
    return localStorage.getItem(CHAT_IMAGE_KEY);
  }

  async function saveCustomChatImage(image) {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      return new Promise((resolve, reject) => {
        const complete = () => {
          if (chrome.runtime?.lastError) reject(new Error("壁纸没有保存成功，请重试。"));
          else resolve();
        };
        if (image) chrome.storage.local.set({ [CHAT_IMAGE_KEY]: image }, complete);
        else chrome.storage.local.remove(CHAT_IMAGE_KEY, complete);
      });
    }
    if (image) localStorage.setItem(CHAT_IMAGE_KEY, image);
    else localStorage.removeItem(CHAT_IMAGE_KEY);
  }

  async function prepareCustomChatImage(file) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      throw new Error("请选择 PNG、JPG 或 WebP 图片。");
    }
    if (file.size > 20 * 1024 * 1024) throw new Error("请选择 20 MB 以内的图片。");
    const bitmap = await createImageBitmap(file).catch(() => {
      throw new Error("图片无法打开，请换一张。");
    });
    try {
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d", { alpha: false });
      ctx.fillStyle = "#FFF5F0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/webp", 0.82);
      if (!isChatImage(image)) throw new Error("无法转换这张图片，请换一张。");
      return image;
    } finally {
      bitmap.close();
    }
  }

  function applyChatWallpaper() {
    const root = document.documentElement;
    const selection = settings.chatWallpaper;
    const preset = CHAT_WALLPAPERS.find((item) => item.id === selection);
    const url = selection === "custom" ? customChatImage : preset?.file && resolveAssetUrl(preset.file);
    if (url) {
      root.style.setProperty("--anime-chat-wallpaper", `url("${url}")`);
      root.dataset.animeChatWallpaper = selection === "custom" ? "custom" : "preset";
    } else {
      root.style.removeProperty("--anime-chat-wallpaper");
      delete root.dataset.animeChatWallpaper;
    }
  }

  const DEFAULT_CAPTIONS = {
    homeSubtitle: "今天的豆包也在努力假装很靠谱。",
    emptyState: "没有活干，先摸会儿鱼。",
    thinking: "正在努力动用脑细胞……",
    working: "键盘敲出火星子啦……",
    success: "居然真的搞定了！",
    error: "坏了，脑袋短路了。"
  };

  const CAPTION_FIELDS = [
    { key: "homeSubtitle", label: "首页副标题", previewState: null },
    { key: "emptyState", label: "空状态吐槽", previewState: null },
    { key: "thinking", label: "思考中", previewState: "thinking" },
    { key: "working", label: "生成中", previewState: "working" },
    { key: "success", label: "完成啦", previewState: "success" },
    { key: "error", label: "出错了?!", previewState: "error" }
  ];

  const STATE_META = {
    thinking: {
      tag: "思考中",
      img: "states/thinking.png",
      animImg: "states/anim_thinking.webp",
      captionKey: "thinking"
    },
    working: {
      tag: "生成中",
      img: "states/working.png",
      animImg: "states/anim_working.webp",
      captionKey: "working"
    },
    success: {
      tag: "完成啦",
      img: "states/success.png",
      animImg: null,
      captionKey: "success"
    },
    error: {
      tag: "出错了?!",
      img: "states/error.png",
      animImg: null,
      captionKey: "error"
    }
  };

  const DEFAULTS = {
    enabled: true,
    wallpaper: "welcome",
    chatWallpaper: "plain",
    funnyCaptions: true,
    statusMascot: true,
    animations: true,
    syncWindowTheme: true,
    customCaptions: { ...DEFAULT_CAPTIONS }
  };

  function resolveAssetUrl(relPath) {
    if (typeof window.__DOUBAO_ANIME_ASSET_RESOLVER__ === "function") {
      return window.__DOUBAO_ANIME_ASSET_RESOLVER__(relPath);
    }
    if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function") {
      return chrome.runtime.getURL("assets/" + relPath);
    }
    return "../assets/processed/" + relPath;
  }

  function isMotionAllowed() {
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return Boolean(settings.animations && !reducedMotion);
  }

  function getCaption(key) {
    const custom = settings.customCaptions && typeof settings.customCaptions[key] === "string"
      ? settings.customCaptions[key].trim()
      : "";
    return custom || DEFAULT_CAPTIONS[key] || "";
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS, customCaptions: { ...DEFAULT_CAPTIONS } };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULTS,
        ...parsed,
        customCaptions: { ...DEFAULT_CAPTIONS, ...(parsed.customCaptions || {}) }
      };
    } catch {
      return { ...DEFAULTS, customCaptions: { ...DEFAULT_CAPTIONS } };
    }
  }

  function saveSettings(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.set({ animeThemeSettings: next });
      } catch {}
    }
  }

  let settings = loadSettings();
  let customChatImage = null;
  const customChatImageReady = loadCustomChatImage().then((image) => {
    if (isChatImage(image)) customChatImage = image;
    applyChatWallpaper();
  }).catch(() => {});

  let wasBusy = false;
  let successTimer = null;
  let previewTimer = null;
  let currentVisualState = "idle";
  let windowThemeStatus = { installed: false, enabled: false };

  function syncOuterWindowTheme(onStatus) {
    if (typeof chrome === "undefined" || !chrome.runtime || typeof chrome.runtime.sendMessage !== "function") {
      if (onStatus) onStatus({ installed: false, enabled: false });
      return;
    }
    const wantEnabled = Boolean(settings.enabled && settings.syncWindowTheme);
    try {
      chrome.runtime.sendMessage({ type: "ANIME_THEME_SYNC_WINDOW_THEME", enabled: wantEnabled }, (res) => {
        if (chrome.runtime.lastError) return;
        if (res) {
          windowThemeStatus = res;
          if (onStatus) onStatus(res);
        }
      });
    } catch {}
  }

  function refreshLiveCaptionsInDom() {
    const sub = document.querySelector(".anime-home-subtitle");
    if (sub) sub.textContent = getCaption("homeSubtitle");
    document.querySelectorAll(".anime-empty-mascot span").forEach((sp) => {
      sp.textContent = getCaption("emptyState");
    });
    if (currentVisualState !== "idle") {
      updateStateBubble(currentVisualState);
    }
  }

  function applyRootAttributes() {
    const root = document.documentElement;
    root.setAttribute("data-anime-theme", settings.enabled ? "on" : "off");
    root.setAttribute("data-anime-captions", settings.funnyCaptions ? "on" : "off");
    root.setAttribute("data-anime-mascot", settings.statusMascot ? "on" : "off");
    root.setAttribute("data-anime-motion", isMotionAllowed() ? "on" : "off");

    applyChatWallpaper();

    const wp = WALLPAPERS.find((w) => w.id === settings.wallpaper) || WALLPAPERS[0];
    root.style.setProperty("--anime-hero-bg", `url("${resolveAssetUrl(wp.file)}")`);
    root.style.setProperty("--anime-hero-pos", wp.pos);
    root.style.setProperty("--anime-chat-bg", `url("${resolveAssetUrl("backgrounds/chat_plain.png")}")`);
    root.style.setProperty("--anime-avatar-url", `url("${resolveAssetUrl("icons/app_64.png")}")`);
    root.style.setProperty("--anime-chat-mascot-url", `url("${resolveAssetUrl("states/sticker_04.png")}")`);
    root.style.setProperty("--anime-candy-url", `url("${resolveAssetUrl("decorations/candy.png")}")`);
    root.style.setProperty("--anime-sparkle-url", `url("${resolveAssetUrl("decorations/sparkle.png")}")`);
    if (document.body) {
      syncBrandAvatars();
      refreshLiveCaptionsInDom();
    }
  }

  function syncModeSwitchHighlight() {
    const sw = document.querySelector('[data-testid="conversation-mode-switch"]');
    if (!sw) return;

    for (const child of Array.from(sw.children)) {
      const text = (child.textContent || "").trim();
      if (!text && child.tagName === "DIV") {
        child.setAttribute("data-anime-mode-thumb", "true");
        continue;
      }
      const ariaSelected = child.getAttribute("aria-selected") === "true" || child.getAttribute("aria-checked") === "true";
      const dataActive = child.getAttribute("data-active") === "true" || child.getAttribute("data-state") === "active";
      const cls = String(child.className || "");
      const hasActiveClass = /\b(active|selected|text-dbx-text-primary|font-medium|font-semibold)\b/.test(cls);
      const isActive = ariaSelected || dataActive || (hasActiveClass && !cls.includes("text-dbx-text-secondary") && !cls.includes("text-dbx-text-tertiary"));

      if (text === "对话" || text === "工作") {
        child.setAttribute("data-anime-mode-active", isActive ? "true" : "false");
      }
    }
  }

  function syncHomeSubtitle() {
    const page = document.querySelector('[data-testid="flow_chat_guidance_page"]');
    if (!page) return;

    const modeSwitch = page.querySelector('[data-testid="conversation-mode-switch"]');
    if (!modeSwitch || !modeSwitch.parentElement) return;

    const group = modeSwitch.parentElement;
    group.setAttribute("data-anime-hero-group", "true");

    for (const child of Array.from(group.children)) {
      const cls = String(child.className || "");
      if (cls.includes("greeting") || cls.includes("text-28") || child.tagName === "H1") {
        child.setAttribute("data-anime-greeting", "true");
        child.querySelectorAll("div, span").forEach((node) => {
          const st = getComputedStyle(node);
          if (
            (st.backgroundColor && st.backgroundColor !== "rgba(0, 0, 0, 0)" && st.backgroundColor !== "transparent") ||
            (st.backgroundImage && st.backgroundImage.includes("gradient"))
          ) {
            if (!(node.textContent || "").trim()) {
              node.style.setProperty("background", "transparent", "important");
              node.style.setProperty("background-image", "none", "important");
            }
          }
        });
      }
    }

    let sub = page.querySelector(".anime-home-subtitle");
    if (!sub) {
      sub = document.createElement("div");
      sub.className = "anime-home-subtitle";
      group.insertBefore(sub, modeSwitch);
    }
    const desired = getCaption("homeSubtitle");
    if (sub.textContent !== desired) sub.textContent = desired;
  }

  function syncBrandAvatars() {
    const animeAvatar = resolveAssetUrl("icons/app_128.png");
    const imgs = document.querySelectorAll('img[src*="doubao_avatar"], img[src*="doubaowork_logo"]');
    imgs.forEach((img) => {
      if (img.closest('[data-testid="flow_chat_guidance_page"]')) return;
      if (settings.enabled) {
        if (!img.dataset.animeOrigSrc) img.dataset.animeOrigSrc = img.src;
        if (img.src !== animeAvatar) img.src = animeAvatar;
      } else if (img.dataset.animeOrigSrc) {
        img.src = img.dataset.animeOrigSrc;
      }
    });
  }

  function syncEmptyStates() {
    const emptySelectors = [
      '[data-testid="EmptyPage"]',
      '[data-testid="conversation-list-v2-project-empty-state"]',
      '[data-testid="office-im-feed-section-empty"]',
      '[data-testid="settings-search-empty"]'
    ];
    for (const sel of emptySelectors) {
      document.querySelectorAll(sel).forEach((container) => {
        if (container.querySelector(".anime-empty-mascot")) return;
        const box = document.createElement("div");
        box.className = "anime-empty-mascot";
        const img = document.createElement("img");
        img.src = resolveAssetUrl(sel.includes("project") ? "states/sticker_04.png" : "states/sleep.png");
        img.alt = "豆包摸鱼插画";
        const span = document.createElement("span");
        span.textContent = getCaption("emptyState");
        box.appendChild(img);
        box.appendChild(span);
        container.prepend(box);
      });
    }
  }

  function isElementVisible(node) {
    if (!node) return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function detectRealClientState() {
    const errorEl =
      document.querySelector('[data-testid="message-error-fallback"]') ||
      document.querySelector('[data-testid="ai-error-boundary-content"]') ||
      document.querySelector('[data-testid="message_box_failed_icon"]');
    if (isElementVisible(errorEl)) return "error";

    const thinkingEl = document.querySelector('[data-testid="message_thinking"]');
    const stopBtn = document.querySelector('[data-testid="chat_input_local_break_button"]');
    const loadingEl = document.querySelector('[data-testid="message_loading"]');

    if (isElementVisible(stopBtn) && isElementVisible(thinkingEl)) return "thinking";
    if (isElementVisible(stopBtn) || isElementVisible(loadingEl)) return "working";
    return "idle";
  }

  function updateStateBubble(state) {
    const bubble = document.getElementById("doubao-anime-state-bubble");
    if (!bubble) return;

    if (!settings.enabled || !settings.statusMascot || state === "idle") {
      bubble.classList.remove("is-visible");
      bubble.removeAttribute("data-state");
      return;
    }

    const meta = STATE_META[state];
    if (!meta) return;

    bubble.setAttribute("data-state", state);
    const img = bubble.querySelector("img");
    const tag = bubble.querySelector(".anime-state-tag");
    const cap = bubble.querySelector(".anime-state-caption");
    if (img) {
      const targetSrc = isMotionAllowed() && meta.animImg ? meta.animImg : meta.img;
      img.src = resolveAssetUrl(targetSrc);
    }
    if (tag) tag.textContent = meta.tag;
    if (cap) cap.textContent = settings.funnyCaptions ? getCaption(meta.captionKey) : meta.tag;
    bubble.classList.add("is-visible");
  }

  function triggerManualStatePreview(state) {
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
    currentVisualState = state;
    updateStateBubble(state);
    previewTimer = setTimeout(() => {
      previewTimer = null;
      evaluateState();
    }, 3500);
  }

  function evaluateState() {
    if (previewTimer) return;
    const detected = detectRealClientState();
    if (detected === "thinking" || detected === "working") {
      wasBusy = true;
      if (successTimer) { clearTimeout(successTimer); successTimer = null; }
      if (currentVisualState !== detected) {
        currentVisualState = detected;
        updateStateBubble(detected);
      }
      return;
    }

    if (detected === "error") {
      wasBusy = false;
      if (successTimer) { clearTimeout(successTimer); successTimer = null; }
      currentVisualState = "error";
      updateStateBubble("error");
      return;
    }

    if (wasBusy && detected === "idle") {
      wasBusy = false;
      currentVisualState = "success";
      updateStateBubble("success");
      successTimer = setTimeout(() => {
        currentVisualState = "idle";
        updateStateBubble("idle");
      }, 4000);
      return;
    }

    if (currentVisualState !== "success") {
      currentVisualState = "idle";
      updateStateBubble("idle");
    }
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else node.setAttribute(k, v);
      }
    }
    if (children) {
      for (const ch of children) {
        if (ch == null) continue;
        node.appendChild(typeof ch === "string" ? document.createTextNode(ch) : ch);
      }
    }
    return node;
  }

  function makeToggleRow(title, desc, settingKey, extraNode) {
    const input = el("input", { type: "checkbox", "data-setting": settingKey });
    return el("label", { class: "anime-toggle-row" }, [
      el("div", null, [
        el("strong", { text: title }),
        el("small", { text: desc }),
        extraNode || null
      ]),
      el("span", { class: "anime-switch" }, [
        input,
        el("span", { class: "anime-switch-slider" })
      ])
    ]);
  }

  function buildControlUI() {
    if (document.getElementById("doubao-anime-dock")) return;

    const triggerImg = el("img", { src: resolveAssetUrl("icons/app_48.png"), alt: "豆包主题" });
    const triggerLabel = el("span", { text: "暖阳糖果" });
    const trigger = el("button", {
      id: "doubao-anime-trigger",
      type: "button",
      title: "暖阳糖果 · 豆包日漫主题设置（壁纸 / 窗口顶栏联动 / 自定义文案 / 一键恢复原版）"
    }, [triggerImg, triggerLabel]);
    const dock = el("div", { id: "doubao-anime-dock" }, [trigger]);
    document.body.appendChild(dock);

    const bubble = el("div", {
      id: "doubao-anime-state-bubble",
      role: "status",
      "aria-live": "polite"
    }, [
      el("img", { src: resolveAssetUrl("states/idle.png"), alt: "豆包状态" }),
      el("div", { class: "anime-state-meta" }, [
        el("span", { class: "anime-state-tag" }),
        el("span", { class: "anime-state-caption" })
      ])
    ]);
    document.body.appendChild(bubble);

    const closeBtn = el("button", { class: "anime-panel-close", type: "button", "aria-label": "关闭", text: "×" });
    const wpGrid = el("div", { class: "anime-wallpaper-grid", id: "anime-wp-grid" });
    const chatGrid = el("div", { class: "anime-wallpaper-grid" });
    const fileInput = el("input", {
      type: "file", accept: "image/png,image/jpeg,image/webp", hidden: ""
    });
    const upload = el("button", { type: "button", class: "anime-btn-mini", text: "导入本地图片" });
    const useCustom = el("button", { type: "button", class: "anime-btn-mini", text: "使用已导入图片", hidden: "" });
    const removeCustom = el("button", { type: "button", class: "anime-btn-mini", text: "移除图片", hidden: "" });
    const chatStatus = el("small", { class: "anime-chat-wallpaper-status", role: "status" });
    const chatControls = el("div", { class: "anime-chat-wallpaper-controls" }, [
      fileInput, upload, useCustom, removeCustom
    ]);
    let changingChatImage = false;

    function selectChatWallpaper(id) {
      settings.chatWallpaper = id;
      saveSettings(settings);
      applyChatWallpaper();
      syncChatWallpaperControls();
    }

    for (const preset of CHAT_WALLPAPERS) {
      const thumb = el("span", { class: "anime-wp-thumb" });
      if (preset.file) thumb.style.backgroundImage = `url("${resolveAssetUrl(preset.file)}")`;
      else thumb.style.backgroundImage = "linear-gradient(125deg, #F0E8FC, #FFF5F0, #FCE1DF)";
      const card = el("button", { type: "button", class: "anime-wp-card", "data-chat-wp-id": preset.id }, [
        thumb, el("span", { class: "anime-wp-name", text: preset.label })
      ]);
      card.addEventListener("click", () => {
        chatStatus.textContent = "";
        selectChatWallpaper(preset.id);
      });
      chatGrid.appendChild(card);
    }

    function syncChatWallpaperControls() {
      const selected = document.documentElement.hasAttribute("data-anime-chat-wallpaper")
        ? settings.chatWallpaper : "plain";
      chatGrid.querySelectorAll("[data-chat-wp-id]").forEach((card) => {
        const active = card.dataset.chatWpId === selected;
        card.classList.toggle("is-selected", active);
        card.setAttribute("aria-pressed", String(active));
        card.disabled = changingChatImage;
      });
      useCustom.hidden = removeCustom.hidden = !customChatImage;
      useCustom.setAttribute("aria-pressed", String(selected === "custom"));
      upload.disabled = useCustom.disabled = removeCustom.disabled = changingChatImage;
    }

    upload.addEventListener("click", () => fileInput.click());
    useCustom.addEventListener("click", () => {
      chatStatus.textContent = "";
      selectChatWallpaper("custom");
    });

    async function changeChatImage(makeImage) {
      changingChatImage = true;
      syncChatWallpaperControls();
      try {
        await customChatImageReady;
        const image = await makeImage();
        await saveCustomChatImage(image);
        customChatImage = image;
        if (image || settings.chatWallpaper === "custom") selectChatWallpaper(image ? "custom" : "plain");
        chatStatus.textContent = image ? "已应用。图片保存在本机。" : "已移除本地壁纸。";
      } catch (error) {
        chatStatus.textContent = error instanceof Error ? error.message : "无法保存壁纸，请重试。";
      } finally {
        changingChatImage = false;
        syncChatWallpaperControls();
      }
    }
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      fileInput.value = "";
      if (file) changeChatImage(() => prepareCustomChatImage(file));
    });
    removeCustom.addEventListener("click", () => changeChatImage(() => null));
    customChatImageReady.then(syncChatWallpaperControls);


    const resetBtn = el("button", { class: "anime-btn-reset", type: "button", id: "anime-btn-reset", text: "恢复默认主题" });
    const winThemeHint = el("div", { class: "anime-window-status", text: "检测窗口顶栏主题包状态中..." });

    // Custom Funny Captions Collapsible Editor
    const captionInputs = {};
    const captionsBody = el("div", { class: "anime-captions-body" });
    for (const field of CAPTION_FIELDS) {
      const inp = el("input", {
        type: "text",
        class: "anime-caption-input",
        maxlength: "40",
        placeholder: DEFAULT_CAPTIONS[field.key],
        "data-caption-key": field.key
      });
      inp.value = settings.customCaptions[field.key] ?? DEFAULT_CAPTIONS[field.key];
      inp.addEventListener("input", () => {
        settings.customCaptions = { ...settings.customCaptions, [field.key]: inp.value };
        saveSettings(settings);
        refreshLiveCaptionsInDom();
      });
      captionInputs[field.key] = inp;

      let previewBtn = null;
      if (field.previewState) {
        previewBtn = el("button", {
          type: "button",
          class: "anime-caption-preview-btn",
          text: "预览角标"
        });
        previewBtn.addEventListener("click", (e) => {
          e.preventDefault();
          triggerManualStatePreview(field.previewState);
        });
      }

      captionsBody.appendChild(
        el("div", { class: "anime-caption-field" }, [
          el("div", { class: "anime-caption-label-row" }, [
            el("span", { text: field.label }),
            previewBtn
          ]),
          inp
        ])
      );
    }

    const resetCaptionsBtn = el("button", { type: "button", class: "anime-btn-mini", text: "恢复默认文案" });
    resetCaptionsBtn.addEventListener("click", () => {
      settings.customCaptions = { ...DEFAULT_CAPTIONS };
      saveSettings(settings);
      for (const f of CAPTION_FIELDS) {
        if (captionInputs[f.key]) captionInputs[f.key].value = DEFAULT_CAPTIONS[f.key];
      }
      refreshLiveCaptionsInDom();
    });
    captionsBody.appendChild(el("div", { class: "anime-captions-actions" }, [resetCaptionsBtn]));

    const captionsDetails = el("details", { class: "anime-captions-details" }, [
      el("summary", { class: "anime-captions-summary" }, [
        el("span", { text: "✎ 自定义俏皮文案（实时生效）" }),
        el("span", { text: "展开 ▾", style: { fontWeight: "400", fontSize: "11px" } })
      ]),
      captionsBody
    ]);

    const panel = el("aside", { id: "doubao-anime-panel", "aria-label": "豆包日漫主题设置" }, [
      el("div", { class: "anime-panel-header" }, [
        el("div", { class: "anime-panel-title" }, [
          el("img", { src: resolveAssetUrl("icons/app_48.png"), alt: "" }),
          el("span", { text: "暖阳糖果 · 豆包日漫主题" })
        ]),
        closeBtn
      ]),
      makeToggleRow("启用暖阳糖果主题", "关闭可立即恢复豆包原版外观", "enabled"),
      makeToggleRow("窗口顶栏同步着色", "与主题开关联动（含外层窗口顶栏）", "syncWindowTheme", winThemeHint),
      makeToggleRow("俏皮装饰文案", "首页副标题与状态吐槽，可随时关", "funnyCaptions"),
      captionsDetails,
      makeToggleRow("状态小豆包角标", "思考 / 生成真动画 · 完成 / 报错联动", "statusMascot"),
      makeToggleRow("帧动画与柔和动效", "关闭则回退为高清静态图", "animations"),
      el("div", { class: "anime-section-label" }, [
        el("span", { text: "聊天壁纸" })
      ]),
      chatGrid,
      chatControls,
      el("small", { class: "anime-chat-wallpaper-status", text: "底图自动柔化，气泡保留实色。" }),
      chatStatus,
      el("div", { class: "anime-section-label" }, [
        el("span", { text: "首页背景壁纸（8 套）" })
      ]),
      wpGrid,
      el("div", { class: "anime-panel-footer" }, [
        resetBtn,
        el("span", { class: "anime-version-note", text: "v1.2 · 顶栏联动版" })
      ])
    ]);
    document.body.appendChild(panel);

    for (const wp of WALLPAPERS) {
      const thumb = el("span", { class: "anime-wp-thumb", style: { backgroundImage: `url("${resolveAssetUrl(wp.file)}")` } });
      const nameSpan = el("span", { class: "anime-wp-name", text: wp.label });
      const card = el("button", { type: "button", class: "anime-wp-card", "data-wp-id": wp.id }, [thumb, nameSpan]);
      card.addEventListener("click", () => {
        settings.wallpaper = wp.id;
        saveSettings(settings);
        applyRootAttributes();
        syncPanelControls();
      });
      wpGrid.appendChild(card);
    }

    function updateWinThemeHint(status) {
      if (!status) return;
      if (status.installed) {
        winThemeHint.classList.add("is-linked");
        winThemeHint.textContent = status.enabled
          ? "✓ 已绑定外层窗口顶栏主题（随主开关自动切换）"
          : "○ 外层窗口顶栏已随开关恢复原色";
      } else {
        winThemeHint.classList.remove("is-linked");
        winThemeHint.textContent = "提示：在扩展页额外加载 adapter/window-theme 即可同步外层窗口顶栏";
      }
    }

    function syncPanelControls() {
      syncChatWallpaperControls();
      panel.querySelectorAll("input[data-setting]").forEach((inp) => {
        inp.checked = Boolean(settings[inp.dataset.setting]);
      });
      panel.querySelectorAll(".anime-wp-card").forEach((c) => {
        c.classList.toggle("is-selected", c.dataset.wpId === settings.wallpaper);
      });
      for (const f of CAPTION_FIELDS) {
        if (captionInputs[f.key] && document.activeElement !== captionInputs[f.key]) {
          captionInputs[f.key].value = settings.customCaptions[f.key] ?? DEFAULT_CAPTIONS[f.key];
        }
      }
      triggerLabel.textContent = settings.enabled ? "暖阳糖果" : "已恢复原版";
      updateWinThemeHint(windowThemeStatus);
    }

    panel.querySelectorAll("input[data-setting]").forEach((inp) => {
      inp.addEventListener("change", () => {
        settings[inp.dataset.setting] = inp.checked;
        saveSettings(settings);
        applyRootAttributes();
        updateStateBubble(currentVisualState);
        if (inp.dataset.setting === "enabled" || inp.dataset.setting === "syncWindowTheme") {
          syncOuterWindowTheme(updateWinThemeHint);
        }
        syncPanelControls();
      });
    });

    resetBtn.addEventListener("click", () => {
      settings.enabled = false;
      saveSettings(settings);
      applyRootAttributes();
      updateStateBubble("idle");
      syncOuterWindowTheme(updateWinThemeHint);
      syncPanelControls();
    });

    closeBtn.addEventListener("click", () => panel.classList.remove("is-open"));

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
        try {
          chrome.runtime.sendMessage({ type: "ANIME_THEME_GET_WINDOW_THEME_STATUS" }, (res) => {
            if (!chrome.runtime.lastError && res) {
              windowThemeStatus = res;
              updateWinThemeHint(res);
            }
          });
        } catch {}
      }
      syncPanelControls();
      panel.classList.toggle("is-open");
    });

    document.addEventListener("click", (e) => {
      if (!panel.classList.contains("is-open")) return;
      if (!panel.contains(e.target) && !trigger.contains(e.target)) {
        panel.classList.remove("is-open");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel.classList.contains("is-open")) {
        panel.classList.remove("is-open");
      }
    });

    syncPanelControls();
    syncOuterWindowTheme(updateWinThemeHint);
  }

  window.DoubaoAnimeTheme = {
    getSettings: () => ({ ...settings, customCaptions: { ...settings.customCaptions } }),
    updateSettings: (patch) => {
      settings = {
        ...settings,
        ...patch,
        customCaptions: { ...settings.customCaptions, ...(patch && patch.customCaptions ? patch.customCaptions : {}) }
      };
      saveSettings(settings);
      applyRootAttributes();
      updateStateBubble(currentVisualState);
      syncOuterWindowTheme();
    },
    setPreviewState: (state) => {
      if (location.protocol === "file:" || location.hostname === "127.0.0.1" || location.hostname === "localhost") {
        currentVisualState = state;
        updateStateBubble(state);
      }
    }
  };

  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (!msg || !msg.type) return;
      if (msg.type === "ANIME_THEME_GET") {
        sendResponse({ settings });
      } else if (msg.type === "ANIME_THEME_UPDATE") {
        settings = {
          ...settings,
          ...(msg.patch || {}),
          customCaptions: { ...settings.customCaptions, ...((msg.patch && msg.patch.customCaptions) || {}) }
        };
        saveSettings(settings);
        applyRootAttributes();
        updateStateBubble(currentVisualState);
        if (msg.patch && ("enabled" in msg.patch || "syncWindowTheme" in msg.patch)) {
          syncOuterWindowTheme();
        }
        sendResponse({ ok: true, settings });
      }
    });
  }

  function runDomSync() {
    syncModeSwitchHighlight();
    syncHomeSubtitle();
    syncBrandAvatars();
    syncEmptyStates();
    evaluateState();
  }

  let syncScheduled = false;
  function scheduleDomSync() {
    if (syncScheduled) return;
    syncScheduled = true;
    requestAnimationFrame(() => {
      syncScheduled = false;
      runDomSync();
    });
  }

  function init() {
    if (location.pathname.includes("cross-site-support")) return;
    applyRootAttributes();
    if (document.body) {
      if (window === window.top) buildControlUI();
      runDomSync();
      const mo = new MutationObserver(scheduleDomSync);
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-selected", "data-active", "data-state", "class", "data-theme"]
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
