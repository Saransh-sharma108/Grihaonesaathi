import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export function NavigationDropdown({
  label,
  icon: Icon,
  to,
  children,
  isActive = false,
  badge,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef(null);
  const containerRef = useRef(null);
  const location = useLocation();

  // Close on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Click outside to dismiss
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Escape key to dismiss
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative inline-flex items-center"
    >
      {/* Primary Pill Button / Link */}
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all duration-200 select-none cursor-pointer ${
          isActive || isOpen
            ? 'bg-white text-forest shadow-xs font-bold'
            : 'text-graphite hover:text-forest hover:bg-white/60 font-medium'
        }`}
      >
        <Link
          to={to}
          onClick={() => setIsOpen(false)}
          className="inline-flex items-center gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-forest/40 rounded-full"
        >
          {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brass shrink-0 animate-fade-in" />}
          {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive || isOpen ? 'text-forest' : 'text-muted'}`} />}
          <span>{label}</span>
        </Link>

        {badge && (
          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-brass/20 text-brass-text uppercase">
            {badge}
          </span>
        )}

        {/* Dropdown Indicator Trigger */}
        <button
          type="button"
          onClick={handleToggle}
          className="p-0.5 rounded-full hover:bg-sand/40 text-muted hover:text-forest transition-transform cursor-pointer outline-none"
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label={`Toggle ${label} menu`}
        >
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180 text-forest' : ''}`}
          />
        </button>
      </div>

      {/* Dropdown Overlay Menu */}
      {isOpen && (
        <div
          className="absolute top-full left-0 mt-2 z-50 bg-white rounded-heritage-xl border border-sand shadow-elevated p-3 animate-in fade-in slide-in-from-top-1 duration-150"
          role="menu"
          aria-orientation="vertical"
        >
          {typeof children === 'function' ? children({ close: () => setIsOpen(false) }) : children}
        </div>
      )}
    </div>
  );
}

export default NavigationDropdown;

