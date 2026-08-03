/* ============================================
   UI Module - DOM Manipulation & Effects
   ============================================ */

const UI = (() => {
  let currentBlobUrl = null;
  /* ---------- Toast System ---------- */
  const showToast = (message, type = 'info', duration = 4000) => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
      success: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  /* ---------- Loading Overlay ---------- */
  const showLoading = (text = 'FLUX.1 Dev is generating your image via Hugging Face...') => {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;
    const textEl = overlay.querySelector('.spinner-text');
    if (textEl) textEl.textContent = text;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const hideLoading = () => {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  /* ---------- Fullscreen Preview ---------- */
  const showFullscreen = (imageUrl) => {
    const modal = document.getElementById('fullscreen-modal');
    const img = document.getElementById('fullscreen-image');
    if (!modal || !img) return;

    const closeBtn = modal.querySelector('.modal-close');
    if (!closeBtn) return;

    let escHandler = null;

    img.src = imageUrl;
    img.alt = 'Generated image preview';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const close = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      if (escHandler) document.removeEventListener('keydown', escHandler);
    };

    closeBtn.onclick = close;

    modal.onclick = (e) => {
      if (e.target === modal) close();
    };

    escHandler = function(e) {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', escHandler);
  };

  /* ---------- Theme Toggle ---------- */
  const toggleTheme = () => {
    const current = Storage.getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    Storage.saveTheme(next);
    updateThemeIcon(next);
    return next;
  };

  const updateThemeIcon = (theme) => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.innerHTML = theme === 'dark'
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  };

  /* ---------- Update Stats ---------- */
  const updateStats = () => {
    const images = Storage.getImageHistory();
    const prompts = Storage.getPromptHistory();
    const favorites = Storage.getFavorites();
    const size = Storage.getStorageSize();

    const setStat = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setStat('stat-images', images.length);
    setStat('stat-prompts', prompts.length);
    setStat('stat-favorites', favorites.length);
    setStat('stat-storage', `${size} KB`);
  };

  /* ---------- Copy to Clipboard ---------- */
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard!', 'success');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied to clipboard!', 'success');
    }
  };

  /* ---------- Display Generated Image ---------- */
  const displayImage = (imageUrl, promptText) => {
    const container = document.getElementById('image-result');
    if (!container) return;

    if (currentBlobUrl && currentBlobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(currentBlobUrl);
    }
    currentBlobUrl = imageUrl.startsWith('blob:') ? imageUrl : null;

    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = promptText ? promptText.replace(/["&<>]/g, '').slice(0, 200) : 'Generated image';
    img.loading = 'lazy';
    img.style.cssText = 'width:100%;display:block';

    const actions = document.createElement('div');
    actions.className = 'image-actions';

    const dlBtn = document.createElement('button');
    dlBtn.className = 'btn btn-sm btn-primary';
    dlBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download`;
    dlBtn.onclick = () => Gallery.downloadImage(imageUrl, 'ai-generated');

    const fsBtn = document.createElement('button');
    fsBtn.className = 'btn btn-sm btn-secondary';
    fsBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg> Fullscreen`;
    fsBtn.onclick = () => showFullscreen(imageUrl);

    actions.appendChild(dlBtn);
    actions.appendChild(fsBtn);

    container.innerHTML = '';
    container.appendChild(img);
    container.appendChild(actions);

    img.onerror = () => {
      container.innerHTML = `
        <div class="image-placeholder">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <p>Failed to load image. Please try again.</p>
        </div>
      `;
      showToast('Image rendering failed. Check console for details.', 'error');
    };
  };

  /* ---------- Show enhanced prompt in thought process ---------- */
  const showThoughtProcess = (steps) => {
    const container = document.getElementById('thought-process');
    if (!container) return;

    container.innerHTML = steps
      .map(
        (step, i) => `
      <div class="step">
        <span class="step-number">${i + 1}</span>
        <span class="step-text">${step}</span>
      </div>
    `
      )
      .join('');

    container.classList.add('active');
  };

  const hideThoughtProcess = () => {
    const container = document.getElementById('thought-process');
    if (container) container.classList.remove('active');
  };

  return {
    showToast,
    showLoading,
    hideLoading,
    showFullscreen,
    toggleTheme,
    updateThemeIcon,
    updateStats,
    copyToClipboard,
    displayImage,
    showThoughtProcess,
    hideThoughtProcess,
  };
})();
