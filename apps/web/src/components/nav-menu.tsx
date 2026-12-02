import { useEffect, useRef, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiSun } from 'react-icons/fi';
import ReactiveThemeSwitcher from './themes.js';

export default function NavMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className="nav-menu" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="nav-menu-trigger"
        aria-expanded={isOpen}
        aria-controls="nav-appearance-panel"
        aria-label={isOpen ? 'Close appearance settings' : 'Open appearance settings'}
        onClick={() => setIsOpen((open) => !open)}
      >
        <FiSun aria-hidden="true" size={20} />
        <span className="nav-menu-chevron" aria-hidden="true">
          {isOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
        </span>
      </button>
      {isOpen && (
        <div id="nav-appearance-panel" className="nav-menu-panel" aria-label="Appearance settings">
          <p className="nav-menu-heading">Appearance</p>
          <ReactiveThemeSwitcher className="nav-appearance-controls" showAccents />
        </div>
      )}
    </div>
  );
}
