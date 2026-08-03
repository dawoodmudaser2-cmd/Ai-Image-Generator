/* ============================================
   Gallery Module - Image History Management
   ============================================ */

const Gallery = (() => {
  /* ---------- Render Gallery ---------- */
  const render = () => {
    const grid = document.getElementById('gallery-grid');
    const empty = document.getElementById('gallery-empty');
    if (!grid) return;

    const images = Storage.getImageHistory();

    if (images.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }

    if (empty) empty.style.display = 'none';

    grid.innerHTML = images
      .map(
        (img) => `
      <div class="gallery-item fade-in" data-id="${img.id}">
        <img src="${img.imageUrl}" alt="${img.prompt || 'Generated image'}" loading="lazy" />
        <div class="gallery-item-overlay">
          <div class="gallery-item-actions">
            <button class="gallery-item-btn gallery-download" data-url="${img.imageUrl}" data-id="${img.id}" aria-label="Download" title="Download">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
            <button class="gallery-item-btn gallery-fullscreen" data-url="${img.imageUrl}" aria-label="Fullscreen" title="Fullscreen">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
            </button>
            <button class="gallery-item-btn gallery-remove" data-id="${img.id}" aria-label="Delete" title="Delete">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    UI.updateStats();
  };

  /* ---------- Gallery Event Delegation ---------- */
  const setupGalleryEvents = () => {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.classList.contains('gallery-download')) {
        downloadImage(btn.dataset.url, `gallery-${btn.dataset.id}`);
      } else if (btn.classList.contains('gallery-fullscreen')) {
        UI.showFullscreen(btn.dataset.url);
      } else if (btn.classList.contains('gallery-remove')) {
        remove(btn.dataset.id);
      }
    });
  };

  /* ---------- Add Image ---------- */
  const add = (imageUrl, prompt, metadata = {}) => {
    const image = {
      imageUrl,
      prompt,
      ...metadata,
    };
    Storage.addImageToHistory(image);
    render();
    UI.updateStats();
  };

  /* ---------- Remove Image ---------- */
  const remove = (id) => {
    Storage.removeImageFromHistory(id);
    render();
    UI.updateStats();
    UI.showToast('Image removed from gallery', 'info');
  };

  /* ---------- Clear All ---------- */
  const clearAll = () => {
    if (Storage.getImageHistory().length === 0) {
      UI.showToast('Gallery is already empty', 'info');
      return;
    }
    Storage.clearImageHistory();
    render();
    UI.updateStats();
    UI.showToast('Gallery cleared', 'success');
  };

  /* ---------- Download Image ---------- */
  const downloadImage = async (url, filename = 'ai-generated-image') => {
    try {
      UI.showToast('Downloading image...', 'info');

      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const ext = blob.type.split('/')[1] || 'png';
      const fullName = `${filename}-${Date.now()}.${ext}`;

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fullName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(link.href), 10000);

      UI.showToast('Image downloaded!', 'success');
    } catch (err) {
      /* Fallback: open in new tab */
      window.open(url, '_blank');
      UI.showToast('Opening image in new tab', 'info');
    }
  };

  /* ---------- Init ---------- */
  const init = () => {
    setupGalleryEvents();
    render();
  };

  return {
    init,
    render,
    add,
    remove,
    clearAll,
    downloadImage,
  };
})();
