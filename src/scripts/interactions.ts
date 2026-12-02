export function initPortfolioInteractions(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- 1. Precision Dual-Layer Cursor ---
  if (finePointer && !prefersReduced) {
    const dot = document.getElementById('pc-cursor-dot');
    const ring = document.getElementById('pc-cursor-ring');
    const label = document.getElementById('pc-cursor-label');

    if (dot && ring && label) {
      document.documentElement.classList.add('has-custom-cursor');

      let mouseX = -100;
      let mouseY = -100;
      let ringX = -100;
      let ringY = -100;
      let visible = false;
      let activeMagnetic: HTMLElement | null = null;

      const setMode = (target: HTMLElement | null) => {
        ring.classList.remove('is-link', 'is-pill', 'is-hidden');
        dot.classList.remove('is-pill', 'is-hidden');

        if (!target) {
          label.textContent = '';
          return;
        }

        // Hide custom cursor while hovering editable/text selection areas if not explicitly interactive
        if (target.closest('input, textarea')) {
          ring.classList.add('is-hidden');
          dot.classList.add('is-hidden');
          return;
        }

        const cursorEl = target.closest<HTMLElement>('[data-cursor], a, button');
        if (!cursorEl) {
          label.textContent = '';
          return;
        }

        const mode = cursorEl.getAttribute('data-cursor') || 'link';
        const pillMap: Record<string, string> = {
          read: 'READ ↗',
          copy: 'COPY',
          copied: 'COPIED',
          zoom: 'ZOOM',
          external: 'OPEN ↗',
        };

        if (pillMap[mode]) {
          label.textContent = pillMap[mode];
          ring.classList.add('is-pill');
          dot.classList.add('is-pill');
        } else {
          label.textContent = '';
          ring.classList.add('is-link');
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!visible) {
          visible = true;
          ringX = mouseX;
          ringY = mouseY;
          dot.classList.add('is-visible');
          ring.classList.add('is-visible');
        }

        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

        const el = document.elementFromPoint(mouseX, mouseY) as HTMLElement | null;
        setMode(el);

        // Subtle magnetic pull on tagged controls (max 3.5px)
        const mag = el?.closest<HTMLElement>('[data-magnetic]') ?? null;
        if (activeMagnetic && activeMagnetic !== mag) {
          activeMagnetic.style.transform = '';
        }
        activeMagnetic = mag;
        if (mag) {
          const rect = mag.getBoundingClientRect();
          const dx = (mouseX - (rect.left + rect.width / 2)) * 0.14;
          const dy = (mouseY - (rect.top + rect.height / 2)) * 0.18;
          const clampedX = Math.max(-3.5, Math.min(3.5, dx));
          const clampedY = Math.max(-3.5, Math.min(3.5, dy));
          mag.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
        }
      };

      const onPointerDown = () => ring.classList.add('is-pressed');
      const onPointerUp = () => ring.classList.remove('is-pressed');
      const onLeave = () => {
        visible = false;
        dot.classList.remove('is-visible');
        ring.classList.remove('is-visible');
        if (activeMagnetic) {
          activeMagnetic.style.transform = '';
          activeMagnetic = null;
        }
      };

      document.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.addEventListener('pointerup', onPointerUp, { passive: true });
      document.addEventListener('mouseleave', onLeave);

      const tick = () => {
        ringX += (mouseX - ringX) * 0.2;
        ringY += (mouseY - ringY) * 0.2;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // --- 2. Click-to-Copy Email ---
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    const email = btn.getAttribute('data-copy-email') || '';
    const textSpan = btn.querySelector<HTMLElement>('[data-copy-label]');
    const originalText = textSpan?.textContent || email;

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        // Ignore clipboard denial in restricted environments
      }
      btn.setAttribute('data-cursor', 'copied');
      if (textSpan) textSpan.textContent = 'Copied';
      window.setTimeout(() => {
        btn.setAttribute('data-cursor', 'copy');
        if (textSpan) textSpan.textContent = originalText;
      }, 1500);
    });
  });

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

    // --- 6. Click-to-Zoom Figures Lightbox ---
    const lightbox = document.getElementById('pc-lightbox');
    const lightboxInner = document.getElementById('pc-lightbox-inner');
    if (lightbox && lightboxInner) {
      articleEl.querySelectorAll<HTMLElement>('figure').forEach((fig) => {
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
}
