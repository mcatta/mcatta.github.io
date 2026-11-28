(() => {
  const STORAGE_KEY = 'mcatta-theme';
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function getEffectiveTheme() {
    const explicit = root.getAttribute('data-theme');
    if (explicit === 'light' || explicit === 'dark') {
      return explicit;
    }
    return darkMedia.matches ? 'dark' : 'light';
  }

  function updateToggleA11y(theme) {
    if (!toggleBtn) return;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggleBtn.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function setTheme(theme, persist = false) {
    root.setAttribute('data-theme', theme);
    updateToggleA11y(theme);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // Ignore storage restrictions (e.g. private browsing)
      }
    }
  }

  updateToggleA11y(getEffectiveTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
      setTheme(next, true);
    });
  }

  darkMedia.addEventListener('change', () => {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (!saved) {
      root.removeAttribute('data-theme');
      updateToggleA11y(getEffectiveTheme());
    }
  });

  // Subtle atmospheric lighting shift on pointer movement (desktop only)
  const artworkFrame = document.getElementById('artwork-frame');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (artworkFrame && finePointer.matches && !reducedMotion.matches) {
    artworkFrame.addEventListener('pointermove', (event) => {
      const rect = artworkFrame.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      artworkFrame.style.setProperty('--pointer-x', `${x.toFixed(1)}%`);
      artworkFrame.style.setProperty('--pointer-y', `${y.toFixed(1)}%`);
    });

    artworkFrame.addEventListener('pointerleave', () => {
      artworkFrame.style.removeProperty('--pointer-x');
      artworkFrame.style.removeProperty('--pointer-y');
    });
  }
})();
