import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n';
import { Globe, Check, ChevronDown } from 'lucide-react';

/**
 * LanguageSwitcher
 * Multilingual selector supporting English, Hindi (हिन्दी), Punjabi (ਪੰਜਾਬੀ), and Haryanvi (हरियाणवी).
 * Renders a completely opaque solid ivory floating menu (#F6F2E9) via a React Portal
 * so background photography never bleeds through and parent containers never clip it.
 */
export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', region: 'English (India)' },
  { code: 'hi', label: 'हिन्दी', region: 'Hindi • हिन्दी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', region: 'Punjabi • ਪੰਜਾਬੀ' },
  { code: 'haryanvi', label: 'हरियाणवी', region: 'Haryanvi • हरियाणवी' },
];

export function LanguageSwitcher({ className = '' }) {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredCode, setHoveredCode] = useState(null);
  const [coords, setCoords] = useState({ top: 0, right: 16, maxHeight: 360 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const currentLang = i18n.language ? i18n.language.split('-')[0] : 'en';
  const activeLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const panelWidth = 252;
    const estimatedPanelHeight = 290;
    const viewportW = document.documentElement.clientWidth || window.innerWidth;
    const viewportH = document.documentElement.clientHeight || window.innerHeight;

    // Align right edge with selector button while keeping panel cleanly inside viewport
    let right = Math.max(12, viewportW - rect.right);
    if (viewportW - right - panelWidth < 12) {
      right = Math.max(12, viewportW - panelWidth - 12);
    }

    // Place directly below selector button; flip upward only if viewport bottom clips it
    const spaceBelow = viewportH - rect.bottom - 12;
    const top =
      spaceBelow >= estimatedPanelHeight || spaceBelow >= rect.top
        ? rect.bottom + 8
        : Math.max(12, rect.top - estimatedPanelHeight - 8);

    setCoords({
      top,
      right,
      maxHeight: Math.max(240, viewportH - 24),
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleClickOutside = (e) => {
      const clickedTrigger = triggerRef.current && triggerRef.current.contains(e.target);
      const clickedMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!clickedTrigger && !clickedMenu) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, updatePosition]);

  const selectLanguage = (code) => {
    changeLanguage(code);
    setIsOpen(false);
  };

  const floatingMenu = isOpen ? (
    <div
      ref={menuRef}
      role="listbox"
      aria-label="Select interface language"
      data-testid="language-dropdown-panel"
      style={{
        position: 'fixed',
        top: `${coords.top}px`,
        right: `${coords.right}px`,
        zIndex: 9999,
        minWidth: '248px',
        width: '252px',
        maxHeight: `${coords.maxHeight}px`,
        backgroundColor: '#F6F2E9',
        color: '#0B3D32',
        border: '1.5px solid #0B3D32',
        borderRadius: '14px',
        boxShadow: '0 16px 38px rgba(11, 61, 50, 0.24), 0 4px 12px rgba(0, 0, 0, 0.10)',
        padding: '8px',
        opacity: 1,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          padding: '8px 12px 9px 12px',
          marginBottom: '6px',
          borderBottom: '1px solid #D9D0BE',
          backgroundColor: '#F6F2E9',
          color: '#0B3D32',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        Language / भाषा / ਭਾਸ਼ਾ
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: '#F6F2E9' }}>
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = lang.code === currentLang;
          const isHovered = hoveredCode === lang.code;

          return (
            <button
              key={lang.code}
              type="button"
              role="option"
              data-lang-option={lang.code}
              aria-selected={isSelected}
              onClick={() => selectLanguage(lang.code)}
              onMouseEnter={() => setHoveredCode(lang.code)}
              onMouseLeave={() => setHoveredCode(null)}
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '9px 12px',
                borderRadius: '10px',
                border: isSelected ? '1px solid #0B3D32' : '1px solid transparent',
                backgroundColor: isSelected
                  ? '#E5DEC9'
                  : isHovered
                  ? '#ECE5D5'
                  : '#F6F2E9',
                color: '#0B3D32',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'background-color 150ms ease, border-color 150ms ease',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: isSelected ? 700 : 600,
                    lineHeight: '1.25',
                    color: '#0B3D32',
                  }}
                >
                  {lang.label}
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 500,
                    lineHeight: '1.2',
                    color: '#2C5E52',
                  }}
                >
                  {lang.region}
                </span>
              </div>

              {isSelected && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '22px',
                    height: '22px',
                    borderRadius: '9999px',
                    backgroundColor: '#0B3D32',
                    color: '#F6F2E9',
                    flexShrink: 0,
                  }}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <div className={`relative inline-block text-left ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        data-testid="language-switcher-button"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 min-h-[38px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-1"
        style={{
          backgroundColor: '#F6F2E9',
          color: '#0B3D32',
          borderColor: isOpen ? '#0B3D32' : '#D5CBB7',
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Current language: ${activeLanguage.label}. Click to switch language.`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: '#0B3D32' }} />
        <span className="font-semibold tracking-wide" style={{ color: '#0B3D32' }}>
          {activeLanguage.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: '#0B3D32' }}
        />
      </button>

      {floatingMenu && typeof document !== 'undefined'
        ? createPortal(floatingMenu, document.body)
        : null}
    </div>
  );
}

export default LanguageSwitcher;
