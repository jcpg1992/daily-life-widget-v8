function ColorStudio({
  theme,
  templates,
  activeTemplateName,
  onChange,
  onSignalChange,
  onBackdropUpload,
  onTemplate,
  onLockTemplate,
  customTemplateSlots = [],
  onLockCustomTemplate,
  onRenameCustomTemplate,
  onReset,
  activePanel,
  onActivePanelChange,
  collapsedPanels,
  onCollapsedPanelsChange,
  utilitySlot,
  deps,
}) {
  const {
    Button,
    backgroundImages = [],
    IconColorSelect,
    IconSelect,
    colorSectionGroups,
    defaultTheme,
    gradientById,
    gradients,
    safeTextForBackground,
    textColors,
    validTextColor,
  } = deps;
  const { ColorSubsection, PaletteSelect } = window.HabitTrackerThemeControls;
  const defaultCollapsedPanels = {
    templates: true,
    backdrop: true,
    headerSection: true,
    designSection: true,
    todaySection: true,
    calendarSection: true,
    statsSection: true,
    addSection: true,
    footerSection: true,
  };
  const [localCollapsedPanels, setLocalCollapsedPanels] = React.useState(defaultCollapsedPanels);
  const panelState = { ...defaultCollapsedPanels, ...(collapsedPanels || localCollapsedPanels) };
  const setPanelState = onCollapsedPanelsChange || setLocalCollapsedPanels;
  const togglePanel = (key) =>
    setPanelState((current) => {
      const nextState = { ...defaultCollapsedPanels, ...current };
      return { ...nextState, [key]: !nextState[key] };
    });
  const [localActivePanel, setLocalActivePanel] = React.useState("templates");
  const activeDesignPanel = activePanel || localActivePanel;
  const setActiveDesignPanel = onActivePanelChange || setLocalActivePanel;
  const renderColorFields = (parts, className = "") => (
    <div className={`theme-grid ${className}`}>
      {parts.map((part) => {
        const colorKeys = part.keys || [part.key];
        const primaryKey = colorKeys[0];
        const selected = gradientById[theme[primaryKey]] || gradientById[defaultTheme[primaryKey]];
        const hasText = part.text !== false;
        const textValue = hasText
          ? validTextColor(theme[`${primaryKey}Text`], safeTextForBackground(selected.id, defaultTheme[`${primaryKey}Text`] || defaultTheme.gridText))
          : null;
        const updateColorKeys = (value) => colorKeys.forEach((key) => onChange(key, value));
        const updateTextKeys = (value) => colorKeys.forEach((key) => onChange(`${key}Text`, value));
        return (
          <label className={`theme-field ${hasText ? "" : "single-control"}`} key={part.key || colorKeys.join("-")}>
            <span>{part.label}</span>
            <div className="theme-row">
              <div className="theme-control">
                <small>Background</small>
                <PaletteSelect
                  label={`${part.label} background`}
                  options={gradients}
                  value={selected.id}
                  onChange={updateColorKeys}
                />
              </div>
              {hasText && (
                <div className="theme-control">
                  <small>Text</small>
                  <PaletteSelect
                    label={`${part.label} text palette`}
                    options={textColors}
                    value={textValue.toLowerCase()}
                    onChange={updateTextKeys}
                  />
                </div>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
  const renderTodayMarkerControls = () => (
    <div className="today-marker-controls section-marker-controls">
      <span className="today-marker-title">Today Marker</span>
      <label className="icon-picker">
        <span>Icon</span>
        <IconSelect
          value={theme.todayMarkerIcon || defaultTheme.todayMarkerIcon}
          color={theme.todayMarkerColor || defaultTheme.todayMarkerColor}
          onChange={(icon) => onSignalChange("todayMarkerIcon", icon)}
        />
      </label>
      <label className="icon-color-picker">
        <span>Color</span>
        <IconColorSelect
          icon={theme.todayMarkerIcon || defaultTheme.todayMarkerIcon}
          value={theme.todayMarkerColor || defaultTheme.todayMarkerColor}
          onChange={(color) => onSignalChange("todayMarkerColor", color)}
        />
      </label>
    </div>
  );

  const renderTemplateControls = () => (
    <>
      <div className="template-grid">
        {templates.map((template) => (
          <button
            className={`template-card ${activeTemplateName === template.name ? "selected" : ""}`}
            key={template.name}
            type="button"
            onClick={() => onTemplate(template)}
          >
            <span>{template.name}</span>
            <i>
              {template.swatches.map((color) => (
                <b key={color} style={{ background: color }} />
              ))}
            </i>
          </button>
        ))}
      </div>
      <div className="lock-current-grid" aria-label="Lock current colors as a template">
        <span>Lock current as</span>
        {templates.filter((template) => !template.custom).map((template) => (
          <Button
            key={`lock-current-${template.name}`}
            variant="soft"
            onClick={() => onLockTemplate(template.name)}
            type="button"
          >
            Lock {template.name}
          </Button>
        ))}
      </div>
      <div className="custom-template-grid" aria-label="Lock custom templates">
        {customTemplateSlots.map((slot, index) => {
          const name = slot.name?.trim() || "New";
          return (
            <label className="custom-template-card" key={`custom-template-${slot.id || index}`}>
              <input
                aria-label={`Custom template ${index + 1} name`}
                maxLength="24"
                onChange={(event) => onRenameCustomTemplate?.(index, event.target.value)}
                placeholder="New"
                type="text"
                value={slot.name || ""}
              />
              <Button
                className="custom-template-lock"
                onClick={() => onLockCustomTemplate?.(index)}
                type="button"
                variant="soft"
              >
                Lock {name}
              </Button>
            </label>
          );
        })}
      </div>
    </>
  );

  const renderBackdropControls = () => (
    <div className="signal-tuner">
      <label className="backdrop-upload-field">
        <small>Image</small>
        <input
          accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp"
          type="file"
          onChange={(event) => {
            onBackdropUpload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <label className="backdrop-source-field">
        <Button className="clear-backdrop-button" variant="soft" onClick={() => onSignalChange("signalImage", "")} type="button">
          Default
        </Button>
      </label>
      <label className="backdrop-tint-field">
        <small>Tint</small>
        <PaletteSelect
          label="Backdrop tint"
          options={textColors}
          value={theme.signalColor || defaultTheme.signalColor}
          onChange={(value) => onSignalChange("signalColor", value)}
        />
      </label>
      <label>
        <small>Strength</small>
        <input type="range" min="0" max="0.85" step="0.01" value={theme.signalOpacity ?? defaultTheme.signalOpacity} onChange={(event) => onSignalChange("signalOpacity", Number(event.target.value))} />
      </label>
      <label>
        <small>Hue</small>
        <input type="range" min="0" max="360" step="1" value={theme.signalHue ?? defaultTheme.signalHue} onChange={(event) => onSignalChange("signalHue", Number(event.target.value))} />
      </label>
      <label>
        <small>Saturation</small>
        <input type="range" min="0.25" max="1.6" step="0.01" value={theme.signalSaturation ?? defaultTheme.signalSaturation} onChange={(event) => onSignalChange("signalSaturation", Number(event.target.value))} />
      </label>
      <label>
        <small>Zoom</small>
        <input type="range" min="120" max="360" step="1" value={theme.signalZoom ?? defaultTheme.signalZoom} onChange={(event) => onSignalChange("signalZoom", Number(event.target.value))} />
      </label>
      <label>
        <small>X</small>
        <input type="range" min="0" max="100" step="1" value={theme.signalX ?? defaultTheme.signalX} onChange={(event) => onSignalChange("signalX", Number(event.target.value))} />
      </label>
      <label>
        <small>Y</small>
        <input type="range" min="0" max="100" step="1" value={theme.signalY ?? defaultTheme.signalY} onChange={(event) => onSignalChange("signalY", Number(event.target.value))} />
      </label>
      {backgroundImages.length > 0 && (
        <div className="backdrop-preset-field">
          <small>Built-in Images</small>
          <div className="backdrop-preset-grid">
            {backgroundImages.map((image) => (
              <button
                className={`backdrop-preset-card ${theme.signalImage === image.src ? "selected" : ""}`}
                key={image.id}
                onClick={() => onSignalChange("signalImage", image.src)}
                type="button"
              >
                <i style={{ backgroundImage: `url("${image.src}")` }} />
                <span>{image.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const designPanels = [
    { id: "templates", title: "TEMPLATES", render: renderTemplateControls },
    { id: "backdrop", title: "BACKDROP IMAGE", render: renderBackdropControls },
    ...colorSectionGroups.map((group) => ({
      id: group.id,
      title: group.title,
      render: () => (
        <div className="section-color-layout">
          {renderColorFields(group.parts, "section-color-grid")}
          {group.includeTodayMarker && renderTodayMarkerControls()}
        </div>
      ),
    })),
  ];
  const activeSection = designPanels.find((panel) => panel.id === activeDesignPanel) || designPanels[0];

  return (
    <section className="color-studio design-tab-studio">
      <div className="color-studio-top">
        <div className="color-studio-utility-slot">
          {utilitySlot}
        </div>
        <div className="color-actions">
          <Button variant="ghost" onClick={onReset}>Reset</Button>
        </div>
      </div>
      <div className="design-section-tabs" aria-label="Design sections" role="tablist">
        {designPanels.map((panel) => (
          <button
            aria-selected={panel.id === activeSection.id}
            className={panel.id === activeSection.id ? "active" : ""}
            key={panel.id}
            onClick={() => setActiveDesignPanel(panel.id)}
            role="tab"
            type="button"
          >
            {panel.title}
          </button>
        ))}
      </div>
      <ColorSubsection title={activeSection.title} collapsed={false} className="active-design-subsection">
        {activeSection.render()}
      </ColorSubsection>
    </section>
  );
}


window.HabitTrackerComponents = {
  ...(window.HabitTrackerComponents || {}),
  ColorStudio,
};
