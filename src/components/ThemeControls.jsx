function useFloatingPosition(open, triggerRef) {
  const [position, setPosition] = React.useState({ left: 0, top: 0, width: 190, maxHeight: 250, ready: false });

  React.useLayoutEffect(() => {
    if (!open) {
      setPosition((current) => ({ ...current, ready: false }));
      return undefined;
    }
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.max(190, Math.round(rect.width));
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
      const gap = 7;
      const below = window.innerHeight - rect.bottom - gap - 8;
      const above = rect.top - gap - 8;
      const maxHeight = Math.max(168, Math.min(280, Math.max(below, above)));
      const top = below >= 168 || below >= above
        ? rect.bottom + gap
        : Math.max(8, rect.top - gap - maxHeight);
      setPosition({ left, top, width, maxHeight, ready: true });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, triggerRef]);

  return position;
}

function useExclusiveMenu(setOpen) {
  const menuId = React.useRef(`menu-${Math.random().toString(36).slice(2)}`);

  React.useEffect(() => {
    const closeOtherMenu = (event) => {
      if (event.detail !== menuId.current) setOpen(false);
    };
    window.addEventListener("habit-tracker-menu-open", closeOtherMenu);
    return () => window.removeEventListener("habit-tracker-menu-open", closeOtherMenu);
  }, [setOpen]);

  const toggleMenu = () => {
    setOpen((current) => {
      const next = !current;
      if (next) {
        window.dispatchEvent(new CustomEvent("habit-tracker-menu-open", { detail: menuId.current }));
      }
      return next;
    });
  };

  return toggleMenu;
}

function PaletteSelect({ label, options, value, onChange }) {
  const selected = options.find((option) => option.id === value || option.value === value) || options[0];
  const selectedValue = selected.id || selected.value;
  const selectedBackground = selected.value;
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef(null);
  const position = useFloatingPosition(open, triggerRef);
  const toggleMenu = useExclusiveMenu(setOpen);

  return (
    <div className={`palette-select ${open ? "open" : ""}`}>
      <button
        aria-expanded={open}
        aria-label={label}
        className="palette-select-trigger"
        onClick={toggleMenu}
        ref={triggerRef}
        type="button"
      >
        <i style={{ background: selectedBackground }} />
        <span>{selected.name}</span>
      </button>
      {open &&
        ReactDOM.createPortal(
          <div className="floating-palette-menu" style={{ left: position.left, top: position.top, width: position.width }}>
            {options.map((option) => {
              const optionValue = option.id || option.value;
              return (
                <button
                  className={optionValue === selectedValue ? "selected" : ""}
                  key={optionValue}
                  onClick={() => {
                    setOpen(false);
                    onChange(optionValue);
                  }}
                  type="button"
                >
                  <i style={{ background: option.value }} />
                  <span>{option.name}</span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}

function ColorSubsection({ title, collapsed, onToggle, children, className = "" }) {
  return (
    <div className={`color-subsection ${className} ${collapsed ? "collapsed-subsection" : ""}`}>
      <div className="color-subsection-head">
        <div>
          <strong>{title}</strong>
        </div>
        {onToggle && (
          <button aria-label={`${collapsed ? "Expand" : "Collapse"} ${title}`} onClick={onToggle} type="button">
            {collapsed ? "+" : "−"}
          </button>
        )}
      </div>
      {!collapsed && children}
    </div>
  );
}

window.HabitTrackerThemeControls = {
  useFloatingPosition,
  useExclusiveMenu,
  PaletteSelect,
  ColorSubsection,
};
