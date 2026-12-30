export function initPortfolioInteractions(): void {
  // --- 3. Category Filter Pills + Keyboard Shortcuts (1-4) ---
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter-btn]'));
  const postRows = Array.from(document.querySelectorAll<HTMLElement>('[data-post-row]'));
  const emptyState = document.getElementById('post-empty-state');

  const applyFilter = (cat: string) => {
    filterBtns.forEach((b) => {
      const isActive = b.getAttribute('data-filter-btn') === cat;
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      b.classList.toggle('bg-[#111111]', isActive);
      b.classList.toggle('text-white', isActive);
      b.classList.toggle('border-[#111111]', isActive);
      b.classList.toggle('bg-white', !isActive);
      b.classList.toggle('text-[#525252]', !isActive);
      b.classList.toggle('border-[#e5e5e5]', !isActive);
    });

    let visibleCount = 0;
    postRows.forEach((row) => {
      const rowCat = row.getAttribute('data-category') || '';
      const show = cat === 'all' || rowCat === cat;
      row.style.display = show ? '' : 'none';
      if (show) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  };

  if (filterBtns.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter-btn') || 'all';
        applyFilter(cat);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < filterBtns.length) {
        const cat = filterBtns[idx].getAttribute('data-filter-btn') || 'all';
        applyFilter(cat);
      }
    });
  }

  // --- 4. Reading Progress Hairline ---
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // --- 5. Enhance Code Blocks with Frame + Copy Button ---
  const articleEl = document.querySelector('.prose-editorial');
  if (articleEl) {
    articleEl.querySelectorAll<HTMLPreElement>('pre.astro-code, pre').forEach((pre) => {
      if (pre.parentElement?.classList.contains('code-frame')) return;
      const lang = pre.getAttribute('data-language') || 'code';

      const frame = document.createElement('div');
      frame.className = 'code-frame';

      const bar = document.createElement('div');
      bar.className = 'code-frame-bar';

      const langLabel = document.createElement('span');
      langLabel.textContent = lang;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className =
        'px-2 py-0.5 rounded border border-[#e5e5e5] bg-white text-[11px] font-mono text-[#525252] hover:text-[#111111] hover:border-[#111111] transition-colors';
      copyBtn.textContent = 'Copy';
      copyBtn.setAttribute('data-cursor', 'copy');

      copyBtn.addEventListener('click', async () => {
        const text = pre.textContent || '';
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          // Ignore clipboard errors in headless environments
        }
        copyBtn.textContent = 'Copied';
        copyBtn.setAttribute('data-cursor', 'copied');
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.setAttribute('data-cursor', 'copy');
        }, 1400);
      });

      bar.appendChild(langLabel);
      bar.appendChild(copyBtn);
      pre.parentNode?.insertBefore(frame, pre);
      frame.appendChild(bar);
      frame.appendChild(pre);
    });
  }

  // --- 6. Click-to-Zoom Figures & Photos Lightbox ---
  const lightbox = document.getElementById('pc-lightbox');
  const lightboxInner = document.getElementById('pc-lightbox-inner');
  const zoomables = Array.from(
    document.querySelectorAll<HTMLElement>('.prose-editorial figure, [data-zoomable]')
  );
  if (lightbox && lightboxInner && zoomables.length > 0) {
    zoomables.forEach((fig) => {
      fig.setAttribute('data-cursor', 'zoom');
      fig.addEventListener('click', () => {
        lightboxInner.innerHTML = fig.innerHTML;
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxInner.innerHTML = '';
    };

    lightbox.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lightbox.classList.contains('is-open')) {
          closeLightbox();
        } else {
          const backLink = document.querySelector<HTMLAnchorElement>('[data-back-index]');
          if (backLink) window.location.href = backLink.href;
        }
      }
    });
  }
}
