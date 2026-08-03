/* ============================================
   Storage Module - LocalStorage Management
   ============================================ */

const Storage = (() => {
  const KEYS = {
    HF_TOKEN: 'ai_img_gen_hf_token',
    HF_MODEL: 'ai_img_gen_hf_model',
    REPLICATE_KEY: 'ai_img_gen_replicate_key',
    REPLICATE_MODEL: 'ai_img_gen_replicate_model',
    IMG_ENDPOINT: 'ai_img_gen_endpoint',
    CORS_PROXY: 'ai_img_gen_cors_proxy',
    THEME: 'ai_img_gen_theme',
    IMAGE_HISTORY: 'ai_img_gen_image_history',
    PROMPT_HISTORY: 'ai_img_gen_prompt_history',
    FAVORITES: 'ai_img_gen_favorites',
    SETTINGS: 'ai_img_gen_settings',
  };

  const MAX_IMAGE_HISTORY = 50;
  const MAX_PROMPT_HISTORY = 100;

  const safeGet = (key, fallback = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const safeSet = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      console.warn('Storage quota exceeded or unavailable');
      return false;
    }
  };

  const safeRemove = (key) => {
    try {
      localStorage.removeItem(key);
    } catch { /* ignore */ }
  };

  /* ---------- Hugging Face ---------- */
  const saveHFToken = (token) => safeSet(KEYS.HF_TOKEN, token);
  const getHFToken = () => safeGet(KEYS.HF_TOKEN, '');
  const saveHFModel = (model) => safeSet(KEYS.HF_MODEL, model);
  const getHFModel = () => safeGet(KEYS.HF_MODEL, 'black-forest-labs/FLUX.1-dev');

  /* ---------- Replicate ---------- */
  const saveReplicateKey = (key) => safeSet(KEYS.REPLICATE_KEY, key);
  const getReplicateKey = () => safeGet(KEYS.REPLICATE_KEY, '');
  const saveReplicateModel = (model) => safeSet(KEYS.REPLICATE_MODEL, model);
  const getReplicateModel = () => safeGet(KEYS.REPLICATE_MODEL, 'black-forest-labs/flux-dev');

  /* ---------- Image Endpoint ---------- */
  const saveImageEndpoint = (url) => safeSet(KEYS.IMG_ENDPOINT, url);
  const getImageEndpoint = () => safeGet(KEYS.IMG_ENDPOINT, '');

  /* ---------- CORS Proxy ---------- */
  const saveCorsProxy = (url) => safeSet(KEYS.CORS_PROXY, url);
  const getCorsProxy = () => safeGet(KEYS.CORS_PROXY, '');

  /* ---------- Theme ---------- */
  const saveTheme = (theme) => {
    safeSet(KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  };
  const getTheme = () => safeGet(KEYS.THEME, 'dark');

  /* ---------- Image History ---------- */
  const getImageHistory = () => safeGet(KEYS.IMAGE_HISTORY, []);

  const addImageToHistory = (image) => {
    const images = getImageHistory();
    images.unshift({
      ...image,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
    });
    while (images.length > MAX_IMAGE_HISTORY) images.pop();
    safeSet(KEYS.IMAGE_HISTORY, images);
    return images;
  };

  const removeImageFromHistory = (id) => {
    const images = getImageHistory().filter((img) => img.id !== id);
    safeSet(KEYS.IMAGE_HISTORY, images);
    return images;
  };

  const clearImageHistory = () => safeSet(KEYS.IMAGE_HISTORY, []);

  /* ---------- Prompt History ---------- */
  const getPromptHistory = () => safeGet(KEYS.PROMPT_HISTORY, []);

  const addPromptToHistory = (prompt) => {
    const prompts = getPromptHistory();
    const entry = {
      text: prompt,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
    };
    const idx = prompts.findIndex((p) => p.text === prompt);
    if (idx !== -1) prompts.splice(idx, 1);
    prompts.unshift(entry);
    while (prompts.length > MAX_PROMPT_HISTORY) prompts.pop();
    safeSet(KEYS.PROMPT_HISTORY, prompts);
    return prompts;
  };

  const removePromptFromHistory = (id) => {
    const prompts = getPromptHistory().filter((p) => p.id !== id);
    safeSet(KEYS.PROMPT_HISTORY, prompts);
    return prompts;
  };

  const clearPromptHistory = () => safeSet(KEYS.PROMPT_HISTORY, []);

  /* ---------- Favorites ---------- */
  const getFavorites = () => safeGet(KEYS.FAVORITES, []);

  const toggleFavorite = (promptText) => {
    const favorites = getFavorites();
    const idx = favorites.indexOf(promptText);
    if (idx !== -1) {
      favorites.splice(idx, 1);
    } else {
      favorites.unshift(promptText);
    }
    safeSet(KEYS.FAVORITES, favorites);
    return favorites;
  };

  const isFavorite = (promptText) => getFavorites().includes(promptText);

  const clearFavorites = () => safeSet(KEYS.FAVORITES, []);

  /* ---------- Settings ---------- */
  const getSettings = () => safeGet(KEYS.SETTINGS, {});
  const saveSettings = (settings) => safeSet(KEYS.SETTINGS, settings);

  /* ---------- Utility ---------- */
  const clearAll = () => {
    Object.values(KEYS).forEach((k) => safeRemove(k));
  };

  const getStorageSize = () => {
    try {
      let total = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length * 2;
        }
      }
      return (total / 1024).toFixed(1);
    } catch {
      return '0';
    }
  };

  return {
    KEYS,
    saveHFToken, getHFToken, saveHFModel, getHFModel,
    saveReplicateKey, getReplicateKey, saveReplicateModel, getReplicateModel,
    saveImageEndpoint, getImageEndpoint,
    saveCorsProxy, getCorsProxy,
    saveTheme, getTheme,
    getImageHistory, addImageToHistory, removeImageFromHistory, clearImageHistory,
    getPromptHistory, addPromptToHistory, removePromptFromHistory, clearPromptHistory,
    getFavorites, toggleFavorite, isFavorite, clearFavorites,
    getSettings, saveSettings,
    clearAll, getStorageSize,
  };
})();
