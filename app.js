/* ============================================
   App Module - Main Application Entry Point
   ============================================ */

const App = (() => {
  /* ---------- HTML Escaping Helpers ---------- */
  const escHtml = (s) => {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(s));
    return div.innerHTML;
  };
  const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- State ---------- */
  const state = {
    selectedStyle: 'Realistic',
    aspectRatio: '1:1',
    quality: 'HD',
    creativity: 50,
    isGenerating: false,
  };

  /* ---------- DOM Cache ---------- */
  const $ = (id) => document.getElementById(id);

  const els = {};

  const cacheDOM = () => {
    els.promptInput = $('prompt-input');
    els.negativePrompt = $('negative-prompt');
    els.generateBtn = $('generate-btn');
    els.clearBtn = $('clear-btn');
    els.copyBtn = $('copy-btn');
    els.randomBtn = $('random-btn');
    els.styleChips = document.querySelectorAll('.style-chip');
    els.ratioBtns = document.querySelectorAll('.ratio-btn');
    els.qualityBtns = document.querySelectorAll('.quality-btn');
    els.creativitySlider = $('creativity-slider');
    els.creativityValue = $('creativity-value');
    els.hfTokenInput = $('hf-token-input');
    els.hfModelInput = $('hf-model-input');
    els.saveHfBtn = $('save-hf-btn');
    els.replicateKeyInput = $('replicate-key-input');
    els.replicateModelInput = $('replicate-model-input');
    els.saveReplicateKeyBtn = $('save-replicate-key-btn');
    els.endpointInput = $('endpoint-input');
    els.saveEndpointBtn = $('save-endpoint-btn');
    els.corsProxyInput = $('cors-proxy-input');
    els.saveCorsProxyBtn = $('save-cors-proxy-btn');
    els.themeToggle = $('theme-toggle');
    els.galleryTab = $('gallery-tab');
    els.historyTab = $('history-tab');
    els.favTab = $('fav-tab');
    els.historyList = $('history-list');
    els.favoritesList = $('favorites-list');
    els.gallerySection = $('gallery-section');
    els.historySection = $('history-section');
    els.favoritesSection = $('favorites-section');
    els.suggestionContainer = $('suggestions');
    els.templateBtn = $('template-btn');
    els.templateDropdown = $('template-dropdown');
    els.dragZone = $('drag-zone');
    els.fullscreenModal = $('fullscreen-modal');
    els.loadingOverlay = $('loading-overlay');
    els.thoughtProcess = $('thought-process');
    els.imageResult = $('image-result');
    els.toastContainer = $('toast-container');
    els.favBtn = $('fav-btn');
    els.clearGalleryBtn = $('clear-gallery-btn');
  };

  /* ---------- Initialize ---------- */
  const init = () => {
    cacheDOM();

    applyTheme();
    setupStyleChips();
    setupRatioButtons();
    setupQualityButtons();
    setupCreativitySlider();
    setupHF();
    setupEndpoint();
    setupCorsProxy();
    setupReplicate();
    setupThemeToggle();
    setupEventListeners();
    setupKeyboardShortcuts();
    setupDragDrop();
    setupSuggestions();
    setupTemplates();
    setupTabs();
    loadHistory();
    loadFavorites();

    Gallery.init();
    UI.updateStats();

    if (els.promptInput) els.promptInput.focus();
  };

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const theme = Storage.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    UI.updateThemeIcon(theme);
  };

  /* ---------- Style Chips ---------- */
  const setupStyleChips = () => {
    els.styleChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        els.styleChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        state.selectedStyle = chip.dataset.style;
      });
    });
  };

  /* ---------- Ratio Buttons ---------- */
  const setupRatioButtons = () => {
    els.ratioBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.ratioBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.aspectRatio = btn.dataset.ratio;
      });
    });
  };

  /* ---------- Quality Buttons ---------- */
  const setupQualityButtons = () => {
    els.qualityBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.qualityBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.quality = btn.dataset.quality;
      });
    });
  };

  /* ---------- Creativity Slider ---------- */
  const setupCreativitySlider = () => {
    if (!els.creativitySlider) return;
    els.creativitySlider.addEventListener('input', () => {
      state.creativity = parseInt(els.creativitySlider.value);
      if (els.creativityValue) els.creativityValue.textContent = state.creativity;
    });
  };

  /* ---------- Hugging Face ---------- */
  const setupHF = () => {
    const token = Storage.getHFToken();
    const model = Storage.getHFModel();
    if (els.hfTokenInput) els.hfTokenInput.value = token;
    if (els.hfModelInput) els.hfModelInput.value = model;
  };

  /* ---------- Endpoint ---------- */
  const setupEndpoint = () => {
    const endpoint = Storage.getImageEndpoint();
    if (els.endpointInput) els.endpointInput.value = endpoint;
  };

  /* ---------- CORS Proxy ---------- */
  const setupCorsProxy = () => {
    const proxy = Storage.getCorsProxy();
    if (els.corsProxyInput) els.corsProxyInput.value = proxy;
  };

  /* ---------- Replicate ---------- */
  const setupReplicate = () => {
    const key = Storage.getReplicateKey();
    const model = Storage.getReplicateModel();
    if (els.replicateKeyInput) els.replicateKeyInput.value = key;
    if (els.replicateModelInput) els.replicateModelInput.value = model;
  };

  /* ---------- Theme Toggle ---------- */
  const setupThemeToggle = () => {
    if (els.themeToggle) {
      els.themeToggle.addEventListener('click', () => {
        UI.toggleTheme();
      });
    }
  };

  /* ---------- Event Listeners ---------- */
  const setupEventListeners = () => {
    if (els.generateBtn) {
      els.generateBtn.addEventListener('click', handleGenerate);
    }

    if (els.clearBtn) {
      els.clearBtn.addEventListener('click', handleClear);
    }

    if (els.copyBtn) {
      els.copyBtn.addEventListener('click', handleCopy);
    }

    if (els.randomBtn) {
      els.randomBtn.addEventListener('click', handleRandom);
    }

    /* Save Hugging Face */
    if (els.saveHfBtn && els.hfTokenInput) {
      els.saveHfBtn.addEventListener('click', () => {
        const token = els.hfTokenInput.value.trim();
        const model = els.hfModelInput?.value.trim() || 'black-forest-labs/FLUX.1-dev';
        if (!token) {
          UI.showToast('Please enter a Hugging Face token', 'error');
          return;
        }
        Storage.saveHFToken(token);
        Storage.saveHFModel(model);
        UI.showToast('Hugging Face settings saved!', 'success');
      });
    }

    /* Save Endpoint */
    if (els.saveEndpointBtn && els.endpointInput) {
      els.saveEndpointBtn.addEventListener('click', () => {
        const url = els.endpointInput.value.trim();
        Storage.saveImageEndpoint(url);
        UI.showToast(url ? 'Custom endpoint saved!' : 'Using Hugging Face API', 'success');
      });
    }

    /* Save CORS Proxy */
    if (els.saveCorsProxyBtn && els.corsProxyInput) {
      els.saveCorsProxyBtn.addEventListener('click', () => {
        const url = els.corsProxyInput.value.trim();
        Storage.saveCorsProxy(url);
        UI.showToast(url ? 'CORS proxy saved!' : 'CORS proxy cleared', 'success');
      });
    }

    /* Save Replicate */
    if (els.saveReplicateKeyBtn && els.replicateKeyInput) {
      els.saveReplicateKeyBtn.addEventListener('click', () => {
        const key = els.replicateKeyInput.value.trim();
        const model = els.replicateModelInput?.value.trim() || 'black-forest-labs/flux-dev';
        if (!key) {
          UI.showToast('Please enter a Replicate API key', 'error');
          return;
        }
        Storage.saveReplicateKey(key);
        Storage.saveReplicateModel(model);
        UI.showToast('Replicate settings saved!', 'success');
      });
    }

    /* Favorite */
    if (els.favBtn) {
      els.favBtn.addEventListener('click', () => {
        const prompt = els.promptInput?.value?.trim();
        if (!prompt) {
          UI.showToast('Enter a prompt first', 'warning');
          return;
        }
        Storage.toggleFavorite(prompt);
        updateFavBtn(prompt);
        loadFavorites();
        UI.showToast(
          Storage.isFavorite(prompt) ? 'Added to favorites!' : 'Removed from favorites',
          'success'
        );
      });
    }

    /* Clear Gallery */
    if (els.clearGalleryBtn) {
      els.clearGalleryBtn.addEventListener('click', () => {
        if (confirm('Clear all images from gallery?')) {
          Gallery.clearAll();
        }
      });
    }

    /* History & Favorites event delegation */
    if (els.historyList) {
      els.historyList.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.classList.contains('load-prompt-btn')) {
          loadPrompt(btn.dataset.id);
        } else if (btn.classList.contains('remove-prompt-btn')) {
          removePrompt(btn.dataset.id);
        }
      });
    }
    if (els.favoritesList) {
      els.favoritesList.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.classList.contains('load-fav-btn')) {
          loadPromptText(btn.dataset.text);
        } else if (btn.classList.contains('remove-fav-btn')) {
          removeFavorite(btn.dataset.text);
        }
      });
    }
  };

  /* ---------- Favorite Button State ---------- */
  const updateFavBtn = (prompt) => {
    if (!els.favBtn || !prompt) return;
    const isFav = Storage.isFavorite(prompt);
    els.favBtn.innerHTML = isFav
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    els.favBtn.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Add to favorites');
  };

  /* ---------- Generate Handler ---------- */
  const handleGenerate = async () => {
    if (state.isGenerating) return;

    const prompt = els.promptInput?.value?.trim();
    if (!prompt) {
      UI.showToast('Please enter a prompt', 'warning');
      els.promptInput?.focus();
      return;
    }

    const hfToken = Storage.getHFToken();
    if (!hfToken) {
      UI.showToast('Please configure your Hugging Face token in settings', 'error');
      return;
    }

    state.isGenerating = true;
    els.generateBtn.disabled = true;
    els.generateBtn.innerHTML = '<span class="spinner-inline"></span> Generating...';

    UI.showThoughtProcess([
      `📝 Analyzing prompt: "${prompt.slice(0, 80)}..."`,
      `🎨 Style: ${state.selectedStyle} | Ratio: ${state.aspectRatio}`,
      `🤖 Sending to FLUX.1 Dev via Hugging Face...`,
    ]);

    try {
      const finalPrompt = Prompt.constructPrompt({
        userPrompt: prompt,
        style: state.selectedStyle,
        aspectRatio: state.aspectRatio,
        quality: state.quality,
        creativity: state.creativity,
        negativePrompt: els.negativePrompt?.value?.trim() || '',
      });

      UI.showThoughtProcess([
        `📤 Sending prompt to FLUX.1 Dev...`,
        `🎨 Style: ${state.selectedStyle} | Ratio: ${state.aspectRatio}`,
        `⚙️ Quality: ${state.quality} | Creativity: ${state.creativity}%`,
      ]);

      const [width, height] = state.aspectRatio === '1:1'
        ? [1024, 1024]
        : state.aspectRatio === '2:3'
        ? [768, 1152]
        : [1152, 648];

      UI.showLoading('FLUX.1 Dev is generating your image via Hugging Face...');

      const imageUrl = await API.generateImage({
        prompt: finalPrompt,
        hfToken,
        hfModel: Storage.getHFModel(),
        endpoint: Storage.getImageEndpoint(),
        corsProxy: Storage.getCorsProxy(),
        replicateKey: Storage.getReplicateKey(),
        replicateModel: Storage.getReplicateModel(),
        aspectRatio: state.aspectRatio,
        width,
        height,
        negativePrompt: els.negativePrompt?.value?.trim() || '',
      });

      UI.hideLoading();
      UI.hideThoughtProcess();

      UI.displayImage(imageUrl, prompt);

      Storage.addPromptToHistory(prompt);
      Gallery.add(imageUrl, prompt, {
        style: state.selectedStyle,
        ratio: state.aspectRatio,
        quality: state.quality,
      });

      loadHistory();
      UI.updateStats();
      UI.showToast('Image generated successfully!', 'success');
    } catch (err) {
      UI.hideLoading();
      UI.hideThoughtProcess();
      UI.showToast(err.message || 'Generation failed. Please try again.', 'error');
      console.error('Generation error:', err);
    } finally {
      state.isGenerating = false;
      els.generateBtn.disabled = false;
      els.generateBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2"/></svg>
        Generate
      `;
    }
  };

  /* ---------- Clear Handler ---------- */
  const handleClear = () => {
    if (els.promptInput) els.promptInput.value = '';
    if (els.negativePrompt) els.negativePrompt.value = '';
    state.creativity = 50;
    if (els.creativitySlider) els.creativitySlider.value = 50;
    if (els.creativityValue) els.creativityValue.textContent = '50';
    if (els.imageResult) {
      els.imageResult.innerHTML = `
        <div class="image-placeholder">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <p>Your generated image will appear here</p>
          <p style="font-size:0.75rem;margin-top:0.5rem">Enter a prompt and click Generate</p>
        </div>
      `;
    }
    UI.hideThoughtProcess();
    updateFavBtn('');
    els.promptInput?.focus();
    UI.showToast('Prompt cleared', 'info');
  };

  /* ---------- Copy Handler ---------- */
  const handleCopy = () => {
    const prompt = els.promptInput?.value?.trim();
    if (!prompt) {
      UI.showToast('Nothing to copy', 'warning');
      return;
    }
    UI.copyToClipboard(prompt);
  };

  /* ---------- Random Handler ---------- */
  const handleRandom = () => {
    const randomPrompt = Prompt.getRandomPrompt();
    if (els.promptInput) {
      els.promptInput.value = randomPrompt;
      updateFavBtn(randomPrompt);
    }
    UI.showToast('Random prompt generated!', 'info');
  };

  /* ---------- Keyboard Shortcuts ---------- */
  const setupKeyboardShortcuts = () => {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleGenerate();
      }
      if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        handleClear();
      }
      if (e.ctrlKey && e.key === 'c' && !window.getSelection()?.toString()) {
        const active = document.activeElement;
        if (active && (active.id === 'prompt-input' || active.id === 'negative-prompt')) {
          return;
        }
        if (els.promptInput?.value?.trim()) {
          e.preventDefault();
          handleCopy();
        }
      }
    });
  };

  /* ---------- Drag & Drop ---------- */
  const setupDragDrop = () => {
    const zone = els.dragZone;
    if (!zone) return;

    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('dragover');
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      if (file.type.startsWith('text/') || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const text = ev.target?.result;
          if (els.promptInput && typeof text === 'string') {
            els.promptInput.value = text.slice(0, 2000);
            UI.showToast('Prompt loaded from file!', 'success');
          }
        };
        reader.readAsText(file);
      } else {
        UI.showToast('Please drop a text file', 'warning');
      }
    });

    zone.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.txt,.md,.text';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const text = ev.target?.result;
          if (els.promptInput && typeof text === 'string') {
            els.promptInput.value = text.slice(0, 2000);
            UI.showToast('Prompt loaded from file!', 'success');
          }
        };
        reader.readAsText(file);
      };
      input.click();
    });
  };

  /* ---------- Suggestions ---------- */
  const setupSuggestions = () => {
    const container = els.suggestionContainer;
    if (!container) return;

    const suggestions = Prompt.getSuggestions().slice(0, 8);
    container.innerHTML = suggestions
      .map((s) => `<button class="suggestion-chip" type="button">${s}</button>`)
      .join('');

    container.addEventListener('click', (e) => {
      const chip = e.target.closest('.suggestion-chip');
      if (!chip) return;
      if (els.promptInput) {
        els.promptInput.value = chip.textContent;
        updateFavBtn(chip.textContent);
        UI.showToast('Suggestion applied!', 'info');
      }
    });
  };

  /* ---------- Templates ---------- */
  const setupTemplates = () => {
    const btn = els.templateBtn;
    const dropdown = els.templateDropdown;
    if (!btn || !dropdown) return;

    const templates = Prompt.getTemplates();
    dropdown.innerHTML = templates
      .map(
        (t) => `
      <div class="template-option" data-prompt="${t.prompt}" data-style="${t.style}">
        <strong>${t.name}</strong>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${t.prompt.slice(0, 80)}...</div>
      </div>`
      )
      .join('');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('active');
    });

    dropdown.addEventListener('click', (e) => {
      const option = e.target.closest('.template-option');
      if (!option) return;
      const prompt = option.dataset.prompt;
      const style = option.dataset.style;
      if (els.promptInput) els.promptInput.value = prompt;
      updateFavBtn(prompt);

      els.styleChips.forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.style === style);
      });
      if (style) state.selectedStyle = style;

      dropdown.classList.remove('active');
      UI.showToast(`Template loaded`, 'success');
    });

    document.addEventListener('click', () => {
      dropdown.classList.remove('active');
    });
  };

  /* ---------- Tabs ---------- */
  const switchTab = (tab) => {
    const tabs = [els.gallerySection, els.historySection, els.favoritesSection];
    tabs.forEach((s) => { if (s) s.style.display = 'none'; });

    const tabBtns = [els.galleryTab, els.historyTab, els.favTab];
    tabBtns.forEach((t) => { if (t) t.classList.remove('active'); });

    if (tab === 'gallery') {
      if (els.gallerySection) els.gallerySection.style.display = 'block';
      if (els.galleryTab) els.galleryTab.classList.add('active');
      Gallery.render();
    } else if (tab === 'history') {
      if (els.historySection) els.historySection.style.display = 'block';
      if (els.historyTab) els.historyTab.classList.add('active');
      loadHistory();
    } else if (tab === 'favorites') {
      if (els.favoritesSection) els.favoritesSection.style.display = 'block';
      if (els.favTab) els.favTab.classList.add('active');
      loadFavorites();
    }
  };

  const setupTabs = () => {
    if (els.galleryTab) els.galleryTab.addEventListener('click', () => switchTab('gallery'));
    if (els.historyTab) els.historyTab.addEventListener('click', () => switchTab('history'));
    if (els.favTab) els.favTab.addEventListener('click', () => switchTab('favorites'));
    switchTab('gallery');
  };

  /* ---------- Load Prompt History ---------- */
  const loadHistory = () => {
    const list = els.historyList;
    if (!list) return;

    const prompts = Storage.getPromptHistory();
    if (prompts.length === 0) {
      list.innerHTML = `
        <div class="gallery-empty">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          <p>No prompt history yet</p>
        </div>`;
      return;
    }

    list.innerHTML = prompts
      .map(
        (p) => `
      <div class="history-item">
        <span class="history-item-text">${escHtml(p.text)}</span>
        <div class="history-item-actions">
          <button class="btn btn-sm btn-secondary load-prompt-btn" data-id="${p.id}" aria-label="Load prompt">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </button>
          <button class="btn btn-sm btn-danger remove-prompt-btn" data-id="${p.id}" aria-label="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>`
      )
      .join('');
  };

  /* ---------- Load Favorites ---------- */
  const loadFavorites = () => {
    const list = els.favoritesList;
    if (!list) return;

    const favorites = Storage.getFavorites();
    if (favorites.length === 0) {
      list.innerHTML = `
        <div class="gallery-empty">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <p>No favorite prompts yet</p>
        </div>`;
      return;
    }

    list.innerHTML = favorites
      .map(
        (fav) => `
      <div class="history-item">
        <span class="history-item-text">${escHtml(fav)}</span>
        <div class="history-item-actions">
          <button class="btn btn-sm btn-secondary load-fav-btn" data-text="${escAttr(fav)}" aria-label="Load">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </button>
          <button class="btn btn-sm btn-danger remove-fav-btn" data-text="${escAttr(fav)}" aria-label="Remove">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>`
      )
      .join('');
  };

  /* ---------- Public Prompt Loaders ---------- */
  const loadPrompt = (id) => {
    const prompts = Storage.getPromptHistory();
    const found = prompts.find((p) => p.id === id);
    if (found && els.promptInput) {
      els.promptInput.value = found.text;
      updateFavBtn(found.text);
      UI.showToast('Prompt loaded', 'success');
    }
  };

  const loadPromptText = (text) => {
    if (els.promptInput) {
      els.promptInput.value = text;
      updateFavBtn(text);
      UI.showToast('Prompt loaded', 'success');
    }
  };

  const removePrompt = (id) => {
    Storage.removePromptFromHistory(id);
    loadHistory();
    UI.showToast('Prompt removed', 'info');
  };

  const removeFavorite = (text) => {
    Storage.toggleFavorite(text);
    loadFavorites();
    updateFavBtn(els.promptInput?.value?.trim() || '');
    UI.showToast('Removed from favorites', 'info');
  };

  return {
    init,
    loadPrompt,
    loadPromptText,
    removePrompt,
    removeFavorite,
    switchTab,
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
