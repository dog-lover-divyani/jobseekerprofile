import { useEffect, useMemo, useRef, useState } from 'react';
import './ThemeSwitcher.css';

const THEME_KEY = 'jobportal-theme';
const THEMES = [
  { id: 'light', label: 'Light', desc: 'Clean & bright' },
  { id: 'dark', label: 'Dark', desc: 'Premium night' },
  { id: 'ocean', label: 'Ocean', desc: 'Blue/teal' },
  { id: 'sunset', label: 'Sunset', desc: 'Pink/amber' },
  { id: 'forest', label: 'Forest', desc: 'Green/mint' },
];

const ThemeSwitcher = () => {
  const [theme, setTheme] = useState(
    localStorage.getItem(THEME_KEY) || 'light'
  );
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const onDown = (e) => {
      if (!open) return;
      if (!rootRef.current) return;
      if (rootRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => {
      if (!open) return;
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = useMemo(
    () => THEMES.find((t) => t.id === theme) || THEMES[0],
    [theme]
  );

  return (
    <div className="theme" ref={rootRef}>
      <button
        type="button"
        className="theme-trigger"
        aria-label="Theme selector"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="theme-icon" aria-hidden="true">◐</span>
        <span className="theme-current">{current.label}</span>
      </button>

      {open && (
        <div className="theme-panel" role="dialog" aria-label="Select theme">
          <div className="theme-panel-title">Choose theme</div>
          <div className="theme-grid">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-option ${t.id === theme ? 'is-active' : ''}`}
                onClick={() => {
                  setTheme(t.id);
                  setOpen(false);
                }}
              >
                <span className={`theme-swatch theme-swatch-${t.id}`} aria-hidden="true" />
                <span className="theme-meta">
                  <span className="theme-name">{t.label}</span>
                  <span className="theme-desc">{t.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
