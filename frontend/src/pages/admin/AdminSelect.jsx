import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

export default function AdminSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  prefixIcon = null,
  className = '',
  ariaLabel,
  disabled = false,
  compact = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState({});
  const [openUpward, setOpenUpward] = useState(false);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const estimatedHeight = Math.min(options.length * 46 + 14, 290);
    const shouldFlipUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    setOpenUpward(shouldFlipUp);

    const baseStyle = {
      position: 'fixed',
      left: `${Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8))}px`,
      width: `${rect.width}px`,
      minWidth: `${Math.max(rect.width, 180)}px`,
      zIndex: 100050,
    };

    if (shouldFlipUp) {
      baseStyle.bottom = `${window.innerHeight - rect.top + 6}px`;
      baseStyle.maxHeight = `${Math.max(140, spaceAbove - 16)}px`;
    } else {
      baseStyle.top = `${rect.bottom + 6}px`;
      baseStyle.maxHeight = `${Math.max(140, spaceBelow - 16)}px`;
    }

    setMenuStyle(baseStyle);
  }, [options.length]);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);

    const handleOutsideClick = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleScrollOrResize = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      updatePosition();
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, options, value, updatePosition]);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape' || e.key === 'Tab') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = options[highlightedIndex];
      if (target) handleSelect(target.value);
    }
  };

  return (
    <div className={`aps-root ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`aps-trigger ${compact ? 'aps-trigger-compact' : ''} ${isOpen ? 'open' : ''}`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        disabled={disabled}
      >
        <span className="aps-trigger-content">
          {prefixIcon && <span className="aps-prefix-ico">{prefixIcon}</span>}
          {selectedOption?.dotColor && (
            <span className="aps-dot" style={{ background: selectedOption.dotColor }} />
          )}
          {selectedOption?.icon && <span className="aps-opt-ico">{selectedOption.icon}</span>}
          <span className={`aps-trigger-label ${!selectedOption ? 'aps-placeholder' : ''}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <FiChevronDown size={15} className={`aps-chevron ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            className={`aps-menu ${openUpward ? 'aps-menu-up' : 'aps-menu-down'}`}
            style={menuStyle}
            role="listbox"
          >
            <div className="aps-menu-scroll">
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`aps-option ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span className="aps-option-left">
                      {opt.dotColor && (
                        <span className="aps-dot" style={{ background: opt.dotColor }} />
                      )}
                      {opt.icon && <span className="aps-opt-ico">{opt.icon}</span>}
                      <span className="aps-option-text">
                        <span className="aps-option-label">{opt.label}</span>
                        {opt.description && (
                          <span className="aps-option-desc">{opt.description}</span>
                        )}
                      </span>
                    </span>
                    {isSelected && <FiCheck size={15} className="aps-check" />}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
