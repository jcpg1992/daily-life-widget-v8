const { useEffect, useMemo, useRef, useState } = React;
const { useFloatingPosition, useExclusiveMenu } = window.HabitTrackerThemeControls || {};
const Icon = ({ children, size = 16 }) => (
  <span className="symbol-icon" style={{ width: size, height: size, fontSize: size * 0.9 }}>
    {children}
  </span>
);

function getStorageProfile() {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawProfile = params.get("life") || params.get("profile") || params.get("space") || "";
    return rawProfile
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
  } catch {
    return "";
  }
}

function scopedStorageKey(key) {
  return STORAGE_PROFILE ? `${key}::${STORAGE_PROFILE}` : key;
}

const STORAGE_PROFILE = getStorageProfile();
const STORAGE_KEY = scopedStorageKey("daily-life-widget-data-v1");
const THEME_KEY = scopedStorageKey("retro-notion-habit-widget-theme-v4");
const TEMPLATE_OVERRIDE_KEY = scopedStorageKey("retro-notion-habit-widget-template-overrides-v4");
const CUSTOM_TEMPLATE_KEY = scopedStorageKey("daily-life-widget-custom-templates-v1");
const THEME_LOCK_VERSION_KEY = scopedStorageKey("daily-life-widget-theme-lock-version");
const THEME_LOCK_VERSION = "20260615u";
const LAYOUT_KEY = "retro-notion-habit-widget-layout-v1";
const LAST_SAVED_KEY = "retro-notion-habit-widget-last-saved-v1";
const VIEW_SETTINGS_KEY = scopedStorageKey("daily-life-widget-view-settings-v1");
const ROW_ORDER_KEY = scopedStorageKey("daily-life-widget-row-order-v1");
const APP_VERSION = "1.0.0-dev";
const DATA_VERSION = window.HabitTrackerStorage?.DATA_VERSION || 1;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_HABITS = 25;
const appAssetUrl = (path) => new URL(String(path || "").replace(/^\.\//, "").replace(/^\//, ""), window.location.href).href;
const icons = (window.HABIT_ICON_OPTIONS || []).map((icon) => ({
  ...icon,
  src: appAssetUrl(icon.src),
}));
const defaultIcon = icons[0]?.id || "star";
const iconSet = new Set(icons.map((icon) => icon.id));
const iconById = Object.fromEntries(icons.map((icon) => [icon.id, icon]));
const {
  defaultIconColor,
  gradients,
  textColors,
  defaultTheme,
  colorSectionGroups,
  gradientById,
  textColorValues,
  baseThemeTemplates,
  templateNameAliases,
} = window.HabitTrackerThemeData;
const {
  prepareBackdropImage,
  validTextColor,
  validIconColor,
  clampNumber,
  buildReadableTheme,
  normalizeTheme,
  normalizeSignalImage,
  themeStyle,
  readFileAsDataUrl,
  readableTextForBackground,
  safeTextForBackground,
} = window.HabitTrackerThemeUtils;
window.HabitTrackerRuntime = { ...(window.HabitTrackerRuntime || {}), iconSet };

const weekdayOptions = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const moodPalette = {
  ochre: "#c39c5d",
  green: "#70aa78",
  brick: "#a24e4f",
  royalBlue: "#456da8",
};

const moodBackgrounds = {
  ochre: "#d6b873",
  green: "#8fc497",
  brick: "#bd6c6b",
  royalBlue: "#7da4c3",
};

const defaultDesignCollapsedPanels = {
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

const moodAssetBase = "public/assets/moods";
const moodAsset = (folder, slug, extension = "svg") => appAssetUrl(`${moodAssetBase}/${folder}/${slug}.${extension}`);
const moodEmotion = (name, folder, color, background, slug = name.toLowerCase(), extension = "svg") => ({
  name,
  slug,
  color,
  background,
  src: moodAsset(folder, slug, extension),
});

const moodCategories = [
  {
    name: "High Energy + Pleasant",
    folder: "high energy & pleasant",
    color: moodPalette.ochre,
    background: moodBackgrounds.ochre,
    colorName: "ochre",
    emotions: [
      "Accomplished",
      "Enthusiastic",
      "Excited",
      "Inspired",
      "Motivated",
      "Optimistic",
      "Happy",
      "Proud",
      "Hopeful",
      ["Playful", "playful", "png"],
      "Confident",
      "Cheerful",
      "Blissful",
      ["Focused", "focues"],
    ],
  },
  {
    name: "Low Energy + Pleasant",
    folder: "low energy & pleasant",
    color: moodPalette.green,
    background: moodBackgrounds.green,
    colorName: "green",
    emotions: [
      "Calm",
      "Peaceful",
      "Relaxed",
      "Content",
      "Cozy",
      "Comfortable",
      "Restful",
      "Thoughtful",
      "Loving",
      "Grateful",
      "Fulfilled",
      "Secure",
      "Chill",
      "Balanced",
    ],
  },
  {
    name: "High Energy + Unpleasant",
    folder: "high energy & unpleasant",
    color: moodPalette.brick,
    background: moodBackgrounds.brick,
    colorName: "brick",
    emotions: [
      "Angry",
      "Frustrated",
      "Furious",
      "Anxious",
      "Stressed",
      "Nervous",
      "Tense",
      "Irritated",
      "Worried",
      "Jealous",
      "Apprehensive",
      "Annoyed",
      "Frightened",
      "Restless",
    ],
  },
  {
    name: "Low Energy + Unpleasant",
    folder: "low energy & unpleasant",
    color: moodPalette.royalBlue,
    background: moodBackgrounds.royalBlue,
    colorName: "royal blue",
    emotions: [
      "Sad",
      "Depressed",
      "Hopeless",
      "Lonely",
      "Rejected",
      "Discouraged",
      "Exhausted",
      "Drained",
      "Bored",
      "Disappointed",
      "Gloomy",
      "Apathetic",
      "Ashamed",
      "Insecure",
    ],
  },
].map((category) => ({
  ...category,
  slug: category.folder,
  emotions: category.emotions.map((emotion) => {
    const [name, slug = String(emotion).toLowerCase(), extension = "svg"] = Array.isArray(emotion) ? emotion : [emotion];
    return moodEmotion(name, category.folder, category.color, category.background, slug, extension);
  }),
}));

const pad = (value) => String(value).padStart(2, "0");
const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const toMonthKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};
const startOfWeek = (date) => {
  const next = startOfDay(date);
  const offset = (next.getDay() + 6) % 7;
  next.setDate(next.getDate() - offset);
  return next;
};
const monthDays = (date) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return Array.from({ length: end.getDate() }, (_, index) =>
    new Date(date.getFullYear(), date.getMonth(), index + 1),
  );
};
const rangeDays = (start, end) => {
  const days = [];
  for (let cursor = startOfDay(start); cursor <= end; cursor = addDays(cursor, 1)) {
    days.push(cursor);
  }
  return days;
};
const percent = (done, total) => (total <= 0 ? 0 : Math.min(100, Math.round((done / total) * 100)));
const hashCode = (value) =>
  String(value)
    .split("")
    .reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 9973, 7);
const habitModelDeps = {
  defaultIcon,
  defaultIconColor,
  iconSet,
  maxHabits: MAX_HABITS,
  textColorValues,
  toKey,
  weekdayOptions,
};
const stampFor = (habit, key) => {
  const hash = hashCode(`${habit.id}-${key}`);
  return {
    hue: hash % 6,
    shape: hash % 5,
  };
};

function createDemoHabits() {
  return window.HabitTrackerSampleData.createDemoHabits({ addDays, toKey });
}

const editablePanels = [
  { id: "header", label: "Header" },
  { id: "colors", label: "Color Studio" },
  { id: "today", label: "Today Check-In" },
  { id: "grid", label: "Habit Grid" },
  { id: "history", label: "Stats" },
  { id: "addHabit", label: "Add Habits and Activities" },
  { id: "footer", label: "Footer / Bottom Controls" },
];

const defaultLayout = editablePanels.reduce((layout, panel) => {
  layout[panel.id] = { x: 0, y: 0, w: 0, h: 0 };
  return layout;
}, {});

function normalizeLayout(layout = {}) {
  return editablePanels.reduce((nextLayout, panel) => {
    const item = layout?.[panel.id] || {};
    nextLayout[panel.id] = {
      x: clampNumber(item.x, -900, 900, 0),
      y: clampNumber(item.y, -900, 900, 0),
      w: clampNumber(item.w, 0, 2400, 0),
      h: clampNumber(item.h, 0, 1800, 0),
    };
    return nextLayout;
  }, {});
}

function getStoredLayout() {
  try {
    return normalizeLayout(JSON.parse(localStorage.getItem(LAYOUT_KEY)));
  } catch {
    return normalizeLayout(defaultLayout);
  }
}

function getStoredLastSaved() {
  return localStorage.getItem(LAST_SAVED_KEY) || "";
}

function getStoredHabitGridView() {
  try {
    const stored = JSON.parse(localStorage.getItem(VIEW_SETTINGS_KEY) || "{}");
    return stored.habitGridView === "monthly" ? "monthly" : "weekly";
  } catch {
    return "weekly";
  }
}

function getStoredMoodSlotOrder() {
  try {
    const stored = JSON.parse(localStorage.getItem(ROW_ORDER_KEY) || "{}");
    const clean = Array.isArray(stored.moodSlotOrder)
      ? stored.moodSlotOrder.filter((slot) => slot === 1 || slot === 2)
      : [];
    return [...new Set([...clean, 1, 2])].slice(0, 2);
  } catch {
    return [1, 2];
  }
}

function reorderItemsById(items, sourceId, targetId) {
  const fromIndex = items.findIndex((item) => item.id === sourceId);
  const toIndex = items.findIndex((item) => item.id === targetId);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return items;
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

function getStoredCollections() {
  try {
    return window.HabitTrackerModels.normalizeDataEnvelope(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return window.HabitTrackerModels.emptyCollections();
  }
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result));
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function getStoredTheme() {
  ensureThemeLockVersion();
  try {
    const stored = JSON.parse(localStorage.getItem(THEME_KEY));
    return normalizeTheme(stored);
  } catch {
    return defaultTheme;
  }
}

function getStoredTemplateOverrides() {
  ensureThemeLockVersion();
  try {
    const stored = JSON.parse(localStorage.getItem(TEMPLATE_OVERRIDE_KEY));
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};
    return Object.entries(stored).reduce((overrides, [name, value]) => {
      overrides[templateNameAliases[name] || name] = normalizeTheme(value);
      return overrides;
    }, {});
  } catch {
    return {};
  }
}

function normalizeCustomTemplates(value) {
  const slots = Array.from({ length: 5 }, (_, index) => ({ id: `custom-${index + 1}`, name: "", theme: null }));
  if (!Array.isArray(value)) return slots;
  value.slice(0, 5).forEach((slot, index) => {
    if (!slot || typeof slot !== "object") return;
    slots[index] = {
      id: `custom-${index + 1}`,
      name: String(slot.name || "").slice(0, 24),
      theme: slot.theme ? normalizeTheme(slot.theme) : null,
    };
  });
  return slots;
}

function getStoredCustomTemplates() {
  ensureThemeLockVersion();
  try {
    return normalizeCustomTemplates(JSON.parse(localStorage.getItem(CUSTOM_TEMPLATE_KEY)));
  } catch {
    return normalizeCustomTemplates([]);
  }
}

function ensureThemeLockVersion() {
  try {
    if (localStorage.getItem(THEME_LOCK_VERSION_KEY) === THEME_LOCK_VERSION) return;
    localStorage.removeItem(THEME_KEY);
    localStorage.removeItem(TEMPLATE_OVERRIDE_KEY);
    localStorage.setItem(THEME_LOCK_VERSION_KEY, THEME_LOCK_VERSION);
  } catch {
    // Storage can be unavailable in some embeds; the baked theme still works.
  }
}

function specificDaysLabel() {
  return "";
}

function habitSettingsForDate(habit, date) {
  const key = typeof date === "string" ? date : toKey(date);
  const history = Array.isArray(habit.settingsHistory) ? habit.settingsHistory : [];
  const matching = history
    .filter((entry) => entry?.effectiveDate && entry.effectiveDate <= key)
    .sort((a, b) => String(a.effectiveDate).localeCompare(String(b.effectiveDate)))
    .pop();
  return {
    timesPerWeek: Math.min(7, Math.max(1, Number(matching?.timesPerWeek ?? habit.timesPerWeek ?? 1))),
    useSpecificDays: false,
    specificDays: [],
  };
}

function isActiveOn(habit, date) {
  const day = startOfDay(date);
  if (day < startOfDay(fromKey(habit.startDate))) return false;
  return true;
}

function canEditHabitOn() {
  return true;
}

function goalForDays(habit, days) {
  const activeDays = days.filter((day) => isActiveOn(habit, day));
  const byWeek = activeDays.reduce((weeks, day) => {
    const week = toKey(startOfWeek(day));
    weeks[week] = (weeks[week] || 0) + 1;
    return weeks;
  }, {});
  return Object.entries(byWeek).reduce((sum, [weekKey, activeDaysInWeek]) => {
    const settings = habitSettingsForDate(habit, weekKey);
    return sum + Math.min(Number(settings.timesPerWeek || 1), activeDaysInWeek);
  }, 0);
}

function completionsForDays(habit, days) {
  return days.filter((day) => isActiveOn(habit, day) && habit.completed[toKey(day)]).length;
}

function currentStreak(habit) {
  let streak = 0;
  for (let day = startOfDay(new Date()); isActiveOn(habit, day); day = addDays(day, -1)) {
    if (!habit.completed[toKey(day)]) break;
    streak += 1;
  }
  return streak;
}

function onTrack(habit, days) {
  const today = startOfDay(new Date());
  const elapsed = days.filter((day) => day <= today && isActiveOn(habit, day));
  return completionsForDays(habit, elapsed) >= goalForDays(habit, elapsed);
}

function Button({ children, className = "", variant = "primary", ...props }) {
  return (
    <button className={`pixel-button ${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}


function EditablePanel({ id, label, layout, editMode, onLayoutChange, onLayoutEditStart, children }) {
  const panelRef = useRef(null);
  const item = layout[id] || defaultLayout[id];
  const panelStyle = {
    transform: item.x || item.y ? `translate(${item.x}px, ${item.y}px)` : undefined,
    width: item.w ? `min(${item.w}px, 100%)` : undefined,
    minHeight: item.h ? `${item.h}px` : undefined,
  };

  const startMove = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onLayoutEditStart();
    const startX = event.clientX;
    const startY = event.clientY;
    const original = { ...item };

    // Pointer listeners live on window so the section keeps moving smoothly
    // even if the cursor leaves the tiny retro handle.
    const move = (moveEvent) => {
      onLayoutChange(id, {
        x: Math.round(original.x + moveEvent.clientX - startX),
        y: Math.round(original.y + moveEvent.clientY - startY),
      });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  const startResize = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onLayoutEditStart();
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const original = { width: rect.width, height: rect.height };

    const resize = (moveEvent) => {
      onLayoutChange(id, {
        w: Math.round(Math.max(260, original.width + moveEvent.clientX - startX)),
        h: Math.round(Math.max(72, original.height + moveEvent.clientY - startY)),
      });
    };
    const stop = () => {
      window.removeEventListener("pointermove", resize);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", resize);
    window.addEventListener("pointerup", stop);
  };

  return (
    <div
      ref={panelRef}
      className={`editable-panel ${editMode ? "layout-editing" : ""}`}
      data-panel={id}
      style={panelStyle}
    >
      {editMode && (
        <div className="layout-edit-overlay" aria-hidden="true">
          <button className="layout-drag-handle" onPointerDown={startMove} type="button">
            <span>↕</span> {label}
          </button>
          <button className="layout-resize-handle" onPointerDown={startResize} type="button">
            ⤡
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

function HabitIcon({ id, color, className = "" }) {
  const icon = iconById[id] || iconById[defaultIcon];
  return (
    <span
      aria-hidden="true"
      className={`habit-icon-image ${className}`}
      style={{
        "--habit-icon-color": color || defaultIconColor,
        "--habit-icon-url": `url("${icon?.src || ""}")`,
      }}
    />
  );
}

function useIconColorMenuPosition(open, triggerRef) {
  const [position, setPosition] = useState({ left: 0, top: 0, maxHeight: 180 });

  useEffect(() => {
    if (!open) return undefined;

    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const viewport = window.visualViewport || {
        width: window.innerWidth,
        height: window.innerHeight,
        offsetLeft: 0,
        offsetTop: 0,
      };
      const menuWidth = 176;
      const gap = 7;
      const edge = 8;
      const minUsefulHeight = 96;
      const maxMenuHeight = 180;
      const viewportLeft = viewport.offsetLeft || 0;
      const viewportTop = viewport.offsetTop || 0;
      const viewportRight = viewportLeft + viewport.width;
      const viewportBottom = viewportTop + viewport.height;
      const spaceBelow = viewportBottom - rect.bottom - gap - edge;
      const spaceAbove = rect.top - viewportTop - gap - edge;
      const preferBelow = spaceBelow >= minUsefulHeight || spaceBelow >= spaceAbove;
      const maxHeight = Math.max(
        minUsefulHeight,
        Math.min(maxMenuHeight, preferBelow ? spaceBelow : spaceAbove),
      );
      const left = Math.max(
        viewportLeft + edge,
        Math.min(rect.left, viewportRight - menuWidth - edge),
      );
      const top = preferBelow
        ? rect.bottom + gap
        : Math.max(viewportTop + edge, rect.top - gap - maxHeight);

      setPosition({ left, top, maxHeight });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
    };
  }, [open, triggerRef]);

  return position;
}

function IconColorSelect({ disabled = false, icon, value, onChange }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const position = useIconColorMenuPosition(open, triggerRef);
  const toggleMenu = useExclusiveMenu(setOpen);

  return (
    <div className={`icon-color-picker-popover ${open ? "open" : ""}`}>
      <button
        aria-expanded={open}
        className="icon-color-trigger"
        disabled={disabled}
        onClick={toggleMenu}
        ref={triggerRef}
        style={{ "--selected-icon-color": value }}
        type="button"
      >
        <HabitIcon id={icon} color={value} />
      </button>
      {open &&
        ReactDOM.createPortal(
          <div
            className="floating-icon-color-menu"
            style={{ left: position.left, top: position.top, maxHeight: position.maxHeight, width: 176 }}
          >
            {textColors.map((color) => (
              <button
                aria-label={`Use ${color.name} icon color`}
                className={String(value || "").toLowerCase() === color.value.toLowerCase() ? "selected" : ""}
                disabled={disabled}
                key={color.value}
                onClick={() => {
                  setOpen(false);
                  onChange(color.value);
                }}
                style={{ "--swatch": color.value }}
                type="button"
              />
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

function IconSelect({ disabled = false, value, color, onChange }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const position = useFloatingPosition(open, triggerRef);
  const toggleMenu = useExclusiveMenu(setOpen);
  const selected = iconById[value] || iconById[defaultIcon];

  return (
    <div className={`habit-icon-select ${open ? "open" : ""}`}>
      <button
        aria-expanded={open}
        aria-label="Choose habit icon"
        className="habit-icon-select-trigger"
        disabled={disabled}
        onClick={toggleMenu}
        ref={triggerRef}
        type="button"
      >
        <HabitIcon id={selected?.id} color={color} />
      </button>
      {open &&
        ReactDOM.createPortal(
          <div
            className="floating-habit-icon-menu"
            onWheel={(event) => event.stopPropagation()}
            style={{
              left: position.left,
              top: position.top,
              maxHeight: position.maxHeight,
              visibility: position.ready ? "visible" : "hidden",
              width: Math.max(position.width, 276),
            }}
          >
            {icons.map((icon) => (
              <button
                aria-label={`Use ${icon.name} icon`}
                className={icon.id === value ? "selected" : ""}
                disabled={disabled}
                key={icon.id}
                onClick={() => {
                  setOpen(false);
                  onChange(icon.id);
                }}
                title={icon.name}
                type="button"
              >
                <HabitIcon id={icon.id} color={color} />
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

function PreviousMonths({ habits, moods, activities, month, hidden, onToggleHidden }) {
  const [statsView, setStatsView] = useState("this");
  const forceTunerStats = (() => {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
      return (
        params.get("corkTune") === "1" ||
        params.get("tune") === "corkboard" ||
        hashParams.get("corkTune") === "1" ||
        (window.location.hash || "").includes("corkTune=1") ||
        localStorage.getItem("daily-life-corkboard-tuner-enabled") === "1"
      );
    } catch {
      return false;
    }
  })();
  const months = useMemo(() => {
    const startKeys = [
      ...habits.flatMap((habit) => [
      habit.startDate,
      ...Object.keys(habit.completed || {}).filter((key) => habit.completed[key]),
      ]),
      ...activities.flatMap((activity) => Object.keys(activity.completed || {}).filter((key) => activity.completed[key])),
      ...moods.map((entry) => entry.date),
    ].filter(Boolean);
    if (!startKeys.length) return [];
    const firstDate = startKeys.map(fromKey).reduce((earliest, date) => (date < earliest ? date : earliest));
    const firstMonth = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);
    const currentMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const result = [];
    for (let cursor = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1); cursor >= firstMonth; cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)) {
      result.push(cursor);
    }
    return result;
  }, [habits, activities, moods, month]);
  const [selectedMonthKeys, setSelectedMonthKeys] = useState([]);

  useEffect(() => {
    const availableKeys = months.map(toMonthKey);
    setSelectedMonthKeys((current) => {
      const stillAvailable = current.filter((key) => availableKeys.includes(key));
      return stillAvailable.length ? stillAvailable : availableKeys;
    });
  }, [months]);

  if (!forceTunerStats && !habits.length && !activities.length && !moods.length) return null;

  const visibleMonths = months.filter((item) => selectedMonthKeys.includes(toMonthKey(item)));
  const toggleMonth = (key) =>
    setSelectedMonthKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  return (
    <section className={`history-panel ${hidden ? "collapsed-section" : ""}`}>
      <div className="history-top">
        <div>
          <strong>Stats</strong>
        </div>
        <div className="history-actions">
          {!hidden && (
            <div className="stats-view-switch" role="group" aria-label="Stats view">
              <button className={statsView === "this" ? "active" : ""} onClick={() => setStatsView("this")} type="button">
                This Month
              </button>
              <button className={statsView === "archive" ? "active" : ""} onClick={() => setStatsView("archive")} type="button">
                Archive
              </button>
            </div>
          )}
          {!hidden && statsView === "archive" && months.length > 0 && (
            <details className="archive-menu">
              <summary>{visibleMonths.length ? `${visibleMonths.length} selected` : "Choose months"}</summary>
              <div>
                {months.map((item) => {
                  const key = toMonthKey(item);
                  return (
                    <label key={key}>
                      <input
                        checked={selectedMonthKeys.includes(key)}
                        onChange={() => toggleMonth(key)}
                        type="checkbox"
                      />
                      <span>{item.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
                    </label>
                  );
                })}
              </div>
            </details>
          )}
        </div>
      </div>
      {!hidden && statsView === "this" && (
        <div className="monthly-summary-grid month-count-1">
          <PreviousMonthsSummary
            month={month}
            habits={habits}
            moods={moods}
            activities={activities}
            monthDays={monthDays}
            toKey={toKey}
            startOfWeek={startOfWeek}
            addDays={addDays}
            isActiveOn={isActiveOn}
            iconById={iconById}
            defaultIcon={defaultIcon}
            moodCategories={moodCategories}
            habitSettingsForDate={habitSettingsForDate}
            renderHabitIcon={(id, color, className = "") => <HabitIcon id={id} color={color} className={className} />}
          />
        </div>
      )}
      {!hidden && statsView === "archive" && (
        <div className="monthly-summary-grid month-count-1 archive-long-card-grid">
          {visibleMonths.map((item) => (
            <PreviousMonthsSummary
              key={toMonthKey(item)}
              month={item}
              habits={habits}
              moods={moods}
              activities={activities}
              monthDays={monthDays}
              toKey={toKey}
              startOfWeek={startOfWeek}
              addDays={addDays}
              isActiveOn={isActiveOn}
              iconById={iconById}
              defaultIcon={defaultIcon}
              moodCategories={moodCategories}
              habitSettingsForDate={habitSettingsForDate}
              renderHabitIcon={(id, color, className = "") => <HabitIcon id={id} color={color} className={className} />}
            />
          ))}
        </div>
      )}
      {!hidden && statsView === "archive" && visibleMonths.length === 0 && (
        <div className="history-empty">
          {months.length ? "Choose a month from the menu." : "Archive summaries will appear after you move beyond your first tracking month."}
        </div>
      )}
    </section>
  );
}

function App() {
  const {
    PreviousMonthsSummary,
    TodayCheckIn,
    HabitGrid,
    AddItemPanel,
    DevPanel,
    ColorStudio,
  } = window.HabitTrackerComponents || {};
  const storedCollections = useMemo(() => getStoredCollections(), []);
  const [habits, setHabits] = useState(() =>
    window.HabitTrackerModels.getStoredHabits({
      storageKey: STORAGE_KEY,
      deps: habitModelDeps,
    }),
  );
  const [moods, setMoods] = useState(() => window.HabitTrackerModels.normalizeMoods(storedCollections.moods || []));
  const [activities, setActivities] = useState(() => window.HabitTrackerModels.normalizeActivities(storedCollections.activities || [], habitModelDeps));
  const [photos, setPhotos] = useState(() => storedCollections.photos || []);
  const [monthlyCapsules, setMonthlyCapsules] = useState(() => storedCollections.monthlyCapsules || []);
  const [theme, setTheme] = useState(getStoredTheme);
  const [templateOverrides, setTemplateOverrides] = useState(getStoredTemplateOverrides);
  const [customTemplates, setCustomTemplates] = useState(getStoredCustomTemplates);
  const [layout, setLayout] = useState(getStoredLayout);
  const [layoutHistory, setLayoutHistory] = useState([]);
  const [lastSaved, setLastSaved] = useState(getStoredLastSaved);
  const [devOpen, setDevOpen] = useState(false);
  const [layoutEditMode, setLayoutEditMode] = useState(false);
  const [activeTemplateName, setActiveTemplateName] = useState("");
  const [activeTab, setActiveTab] = useState("today");
  const [designCollapsedPanels, setDesignCollapsedPanels] = useState(defaultDesignCollapsedPanels);
  const [activeDesignPanel, setActiveDesignPanel] = useState("templates");
  const [month, setMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [displayFilter, setDisplayFilter] = useState("all");
  const [todayHidden, setTodayHidden] = useState(false);
  const [habitGridHidden, setHabitGridHidden] = useState(false);
  const [habitGridView, setHabitGridView] = useState(getStoredHabitGridView);
  const [moodSlotOrder, setMoodSlotOrder] = useState(getStoredMoodSlotOrder);
  const [historyHidden, setHistoryHidden] = useState(false);
  const [addHabitHidden, setAddHabitHidden] = useState(true);
  const [editingHabitId, setEditingHabitId] = useState("");
  const [editingActivityId, setEditingActivityId] = useState("");
  const [backupFallback, setBackupFallback] = useState(null);
  const addPanelScrollRef = useRef(null);

  const scrollToAddPanel = () => {
    window.setTimeout(() => {
      const target = addPanelScrollRef.current || document.querySelector('[data-panel="addHabit"]');
      if (!target) return;
      const scroller = target.closest(".widget-shell") || document.querySelector(".widget-shell") || document.scrollingElement;
      if (!scroller) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const targetTop =
        target.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        12;
      const nextTop = Math.max(0, targetTop);
      scroller.scrollTop = nextTop;
      scroller.scrollTo?.({ top: nextTop, behavior: "smooth" });
    }, 60);
  };

  useEffect(() => {
    if ((editingHabitId || editingActivityId) && !addHabitHidden) {
      scrollToAddPanel();
    }
  }, [editingHabitId, editingActivityId, addHabitHidden]);

  const markSaved = () => {
    const timestamp = new Date().toISOString();
    localStorage.setItem(LAST_SAVED_KEY, timestamp);
    setLastSaved(timestamp);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(window.HabitTrackerStorage.appEnvelope({ habits, moods, activities, photos, monthlyCapsules })));
    markSaved();
  }, [habits, moods, activities, photos, monthlyCapsules]);

  useEffect(() => {
    localStorage.setItem(VIEW_SETTINGS_KEY, JSON.stringify({ habitGridView }));
  }, [habitGridView]);

  useEffect(() => {
    localStorage.setItem(ROW_ORDER_KEY, JSON.stringify({ moodSlotOrder }));
  }, [moodSlotOrder]);

  useEffect(() => {
    const saveTheme = window.setTimeout(() => {
      try {
        localStorage.setItem(THEME_KEY, JSON.stringify(theme));
      } catch {
        localStorage.setItem(THEME_KEY, JSON.stringify({ ...theme, signalImage: "" }));
      }
      markSaved();
    }, 220);
    return () => window.clearTimeout(saveTheme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(TEMPLATE_OVERRIDE_KEY, JSON.stringify(templateOverrides));
    markSaved();
  }, [templateOverrides]);
  useEffect(() => {
    localStorage.setItem(CUSTOM_TEMPLATE_KEY, JSON.stringify(customTemplates));
    markSaved();
  }, [customTemplates]);

  const monthDayList = useMemo(() => monthDays(month), [month]);
  const templates = useMemo(
    () =>
      [
        ...baseThemeTemplates.map((template) => ({
          ...template,
          theme: buildReadableTheme({ ...template.theme, ...(templateOverrides[template.name] || {}) }),
        })),
        ...customTemplates
          .filter((slot) => slot.theme && slot.name?.trim())
          .map((slot) => ({
            name: slot.name.trim(),
            swatches: ["#7da4c3", "#70aa78", "#c39c5d", "#456da8"],
            theme: buildReadableTheme(slot.theme),
            custom: true,
          })),
      ],
    [customTemplates, templateOverrides],
  );
  useEffect(() => {
    if (!["all", "habits", "activities", "moods"].includes(displayFilter)) {
      setDisplayFilter("all");
    }
  }, [displayFilter]);

  const displayedHabits = useMemo(() => {
    if (displayFilter !== "all" && displayFilter !== "habits") return [];
    return habits.filter((habit) => !habit.hidden);
  }, [habits, displayFilter]);
  const displayedActivities = useMemo(() => {
    if (displayFilter !== "all" && displayFilter !== "activities") return [];
    return activities.filter((activity) => !activity.hidden);
  }, [activities, displayFilter]);
  const showMoodRows = displayFilter === "all" || displayFilter === "moods";
  const moodFilter = "";

  const visibleRowTotal = habits.filter((habit) => !habit.hidden).length + activities.filter((activity) => !activity.hidden).length;

  const addHabit = (habit) =>
    setHabits((current) => {
      const visibleHabits = current.filter((item) => !item.hidden).length;
      const visibleActivities = activities.filter((item) => !item.hidden).length;
      return visibleHabits + visibleActivities >= MAX_HABITS ? current : [habit, ...current];
    });
  const reorderHabits = (sourceId, targetId) => {
    setHabits((current) => reorderItemsById(current, sourceId, targetId));
  };
  const reorderActivities = (sourceId, targetId) => {
    setActivities((current) => reorderItemsById(current, sourceId, targetId));
  };
  const reorderMoodSlots = (sourceSlot, targetSlot) => {
    setMoodSlotOrder((current) => {
      const clean = [...new Set([...(Array.isArray(current) ? current : []), 1, 2])].filter((slot) => slot === 1 || slot === 2).slice(0, 2);
      const fromIndex = clean.indexOf(sourceSlot);
      const toIndex = clean.indexOf(targetSlot);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return clean;
      const next = [...clean];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };
  const updateHabit = (id, patch) => {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;
        const todayKey = toKey(new Date());
        const baseHistory = Array.isArray(habit.settingsHistory) && habit.settingsHistory.length
          ? habit.settingsHistory
          : [
              {
                effectiveDate: habit.startDate || todayKey,
                timesPerWeek: Number(habit.timesPerWeek || 1),
                useSpecificDays: Boolean(habit.useSpecificDays),
                specificDays: Array.isArray(habit.specificDays) ? habit.specificDays : [],
              },
            ];
        const nextSettingsHistory = [
          ...baseHistory.filter((entry) => entry.effectiveDate < todayKey),
          {
            effectiveDate: todayKey,
            timesPerWeek: Number(patch.timesPerWeek || habit.timesPerWeek || 1),
            useSpecificDays: Boolean(patch.useSpecificDays),
            specificDays: Array.isArray(patch.specificDays) ? patch.specificDays : [],
          },
        ];
        return window.HabitTrackerModels.normalizeHabit(
          {
            ...habit,
            ...patch,
            id: habit.id,
            completed: habit.completed,
            hidden: habit.hidden,
            startDate: habit.startDate,
            settingsHistory: nextSettingsHistory,
          },
          habitModelDeps,
        );
      }),
    );
    setEditingHabitId("");
  };
  const startEditingHabit = (id) => {
    setEditingHabitId(id);
    setEditingActivityId("");
    setAddHabitHidden(false);
    setActiveTab("add");
  };
  const addActivity = (activity) =>
    setActivities((current) => {
      const visibleHabits = habits.filter((item) => !item.hidden).length;
      const visibleActivities = current.filter((item) => !item.hidden).length;
      return visibleHabits + visibleActivities >= MAX_HABITS ? current : [window.HabitTrackerModels.normalizeActivity(activity, habitModelDeps), ...current];
    });
  const updateActivity = (id, patch) => {
    setActivities((current) =>
      current.map((activity) =>
        activity.id === id
          ? window.HabitTrackerModels.normalizeActivity(
              {
                ...activity,
                ...patch,
                id: activity.id,
                completed: activity.completed,
                hidden: activity.hidden,
              },
              habitModelDeps,
            )
          : activity,
      ),
    );
    setEditingActivityId("");
  };
  const startEditingActivity = (id) => {
    setEditingActivityId(id);
    setEditingHabitId("");
    setAddHabitHidden(false);
    setActiveTab("add");
  };
  const deleteHabit = (id) => setHabits((current) => current.filter((habit) => habit.id !== id));
  const toggleHidden = (id) =>
    setHabits((current) =>
      current.map((habit) => (habit.id === id ? { ...habit, hidden: !habit.hidden } : habit)),
    );
  const toggleActivityHidden = (id) =>
    setActivities((current) =>
      current.map((activity) => (activity.id === id ? { ...activity, hidden: !activity.hidden } : activity)),
    );
  const toggleDay = (id, key) =>
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              completed: {
                ...habit.completed,
                [key]: !habit.completed[key],
              },
            }
          : habit,
      ),
    );
  const toggleActivityDay = (id, key) =>
    setActivities((current) =>
      current.map((activity) =>
        activity.id === id
          ? {
              ...activity,
              completed: {
                ...activity.completed,
                [key]: !activity.completed?.[key],
              },
            }
          : activity,
      ),
    );
  const updateMood = (date, slot, value) =>
    setMoods((current) => {
      const withoutSlot = current.filter((entry) => !(entry.date === date && entry.slot === slot));
      if (!value) return withoutSlot;
      const [category, emotion] = value.split("|");
      const duplicateIndex = withoutSlot.findIndex((entry) => entry.date === date && entry.emotion === emotion && entry.category === category);
      const withoutDuplicate = duplicateIndex >= 0 ? withoutSlot.filter((_, index) => index !== duplicateIndex) : withoutSlot;
      return window.HabitTrackerModels.normalizeMoods([...withoutDuplicate, { date, slot, category, emotion }]);
    });

  const updateLayoutPanel = (id, patch) =>
    setLayout((current) => ({
      ...current,
      [id]: { ...(current[id] || defaultLayout[id]), ...patch },
    }));
  const rememberLayout = () =>
    setLayoutHistory((history) => [...history.slice(-19), normalizeLayout(layout)]);
  const undoLayout = () =>
    setLayoutHistory((history) => {
      if (!history.length) return history;
      const previous = history[history.length - 1];
      setLayout(previous);
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(previous));
      markSaved();
      return history.slice(0, -1);
    });
  const saveLayout = () => {
    const payload = {
      panels: normalizeLayout(layout),
      collapsed: { todayHidden, habitGridHidden, historyHidden, addHabitHidden },
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(payload.panels));
    markSaved();
  };
  const resetLayout = () => {
    rememberLayout();
    const nextLayout = normalizeLayout(defaultLayout);
    setLayout(nextLayout);
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(nextLayout));
    markSaved();
  };
  const exportLayout = () =>
    downloadJson(`habit-tracker-layout-${toKey(new Date())}.json`, {
      version: APP_VERSION,
      dataVersion: DATA_VERSION,
      exportedAt: new Date().toISOString(),
      layout: normalizeLayout(layout),
      collapsed: { habitGridHidden, historyHidden, addHabitHidden },
    });
  const importLayout = async (file) => {
    if (!file) return;
    const data = await readJsonFile(file);
    const importedLayout = data.layout || data.panels || data;
    rememberLayout();
    setLayout(normalizeLayout(importedLayout));
    if (data.collapsed) {
      setHabitGridHidden(Boolean(data.collapsed.habitGridHidden));
      setHistoryHidden(Boolean(data.collapsed.historyHidden));
      setAddHabitHidden(Boolean(data.collapsed.addHabitHidden));
    }
    markSaved();
  };
  const createFullBackupPayload = () => ({
      version: APP_VERSION,
      dataVersion: DATA_VERSION,
      exportedAt: new Date().toISOString(),
      items: window.HabitTrackerStorage.appEnvelope({ habits, moods, activities, photos, monthlyCapsules }),
      habits,
      moods,
      activities,
      photos,
      monthlyCapsules,
      theme,
      templateOverrides,
      customTemplates,
      layout: normalizeLayout(layout),
      settings: {
        activeTemplateName,
        displayFilter,
        habitGridView,
        moodSlotOrder,
        month: toMonthKey(month),
        collapsed: { habitGridHidden, historyHidden, addHabitHidden },
      },
    });
  const createThemeBackupPayload = () => ({
    version: APP_VERSION,
    dataVersion: DATA_VERSION,
    exportedAt: new Date().toISOString(),
    type: "daily-life-theme",
    theme,
    templateOverrides,
    customTemplates,
    activeTemplateName,
  });
  const exportJsonWithFallback = (filename, data, message) => {
    try {
      downloadJson(filename, data);
    } catch {
      // Some embedded browsers block downloads. The visible JSON below is the reliable fallback.
    }
    setBackupFallback({
      filename,
      message,
      json: JSON.stringify(data, null, 2),
    });
  };
  const exportBackup = () =>
    exportJsonWithFallback(
      `daily-life-full-backup-${toKey(new Date())}.json`,
      createFullBackupPayload(),
      "Backup ready. If it did not download, use Copy JSON below.",
    );
  const exportThemeBackup = () =>
    exportJsonWithFallback(
      `daily-life-theme-backup-${toKey(new Date())}.json`,
      createThemeBackupPayload(),
      "Theme backup ready. If it did not download, use Copy JSON below.",
    );
  const applyBackupData = (data, filename = "imported-backup.json") => {
    const importedEnvelope = window.HabitTrackerModels.normalizeDataEnvelope(data.items || data);
    setHabits(window.HabitTrackerModels.normalizeHabits(importedEnvelope.habits || [], habitModelDeps));
    setMoods(window.HabitTrackerModels.normalizeMoods(importedEnvelope.moods || []));
    setActivities(window.HabitTrackerModels.normalizeActivities(importedEnvelope.activities || [], habitModelDeps));
    setPhotos(importedEnvelope.photos || []);
    setMonthlyCapsules(importedEnvelope.monthlyCapsules || []);
    if (data.theme) setTheme(normalizeTheme(data.theme));
    if (data.templateOverrides) setTemplateOverrides(data.templateOverrides);
    if (data.customTemplates) setCustomTemplates(normalizeCustomTemplates(data.customTemplates));
    if (data.layout) {
      rememberLayout();
      setLayout(normalizeLayout(data.layout));
    }
    if (data.settings) {
      setActiveTemplateName(data.settings.activeTemplateName || "");
      setDisplayFilter(data.settings.displayFilter || "all");
      setHabitGridView(data.settings.habitGridView === "monthly" ? "monthly" : "weekly");
      if (Array.isArray(data.settings.moodSlotOrder)) {
        const cleanMoodOrder = data.settings.moodSlotOrder.filter((slot) => slot === 1 || slot === 2);
        setMoodSlotOrder([...new Set([...cleanMoodOrder, 1, 2])].slice(0, 2));
      }
      if (data.settings.month) {
        const [year, monthNumber] = data.settings.month.split("-").map(Number);
        if (year && monthNumber) setMonth(new Date(year, monthNumber - 1, 1));
      }
      setHabitGridHidden(Boolean(data.settings.collapsed?.habitGridHidden));
      setHistoryHidden(Boolean(data.settings.collapsed?.historyHidden));
      setAddHabitHidden(Boolean(data.settings.collapsed?.addHabitHidden));
    }
    markSaved();
    setBackupFallback({
      filename,
      message: "Backup imported.",
      json: "",
    });
  };
  const importBackup = async (file, { confirmOverwrite = true } = {}) => {
    if (!file) return;
    if (
      confirmOverwrite &&
      !window.confirm("Import this backup? This will replace the current Daily Life data saved in this browser.")
    ) {
      return;
    }
    const data = await readJsonFile(file);
    applyBackupData(data, file.name || "imported-backup.json");
  };
  const importBackupText = async (jsonText) => {
    const trimmedText = String(jsonText || "").trim();
    if (!trimmedText) {
      setBackupFallback({
        filename: "pasted-backup.json",
        message: "Paste backup JSON before importing.",
        json: "",
      });
      return;
    }
    try {
      const data = JSON.parse(trimmedText);
      applyBackupData(data, "pasted-backup.json");
    } catch (error) {
      setBackupFallback({
        filename: "pasted-backup.json",
        message: `Could not import pasted backup: ${error?.message || "Invalid JSON"}`,
        json: trimmedText,
      });
    }
  };
  const importThemeBackup = async (file) => {
    if (!file) return;
    if (!window.confirm("Import this theme backup? This will replace the current Daily Life colors and template locks.")) {
      return;
    }
    const data = await readJsonFile(file);
    if (data.theme) setTheme(normalizeTheme(data.theme));
    if (data.templateOverrides) {
      const normalizedOverrides = Object.entries(data.templateOverrides).reduce((overrides, [name, value]) => {
        overrides[templateNameAliases[name] || name] = normalizeTheme(value);
        return overrides;
      }, {});
      setTemplateOverrides(normalizedOverrides);
      localStorage.setItem(TEMPLATE_OVERRIDE_KEY, JSON.stringify(normalizedOverrides));
    }
    if (data.customTemplates) {
      const normalizedCustomTemplates = normalizeCustomTemplates(data.customTemplates);
      setCustomTemplates(normalizedCustomTemplates);
      localStorage.setItem(CUSTOM_TEMPLATE_KEY, JSON.stringify(normalizedCustomTemplates));
    }
    setActiveTemplateName(data.activeTemplateName || "");
    markSaved();
    setBackupFallback({
      filename: file.name || "theme-backup.json",
      message: "Theme backup imported.",
      json: "",
    });
  };
  const clearDemo = () => setHabits([]);
  const loadSamples = () => {
    setHabits(window.HabitTrackerModels.normalizeHabits(createDemoHabits().map((habit) => ({ ...habit, sample: true })), habitModelDeps));
    setDisplayFilter("all");
  };
  const clearSamples = () =>
    setHabits((current) =>
      current.filter((habit) => !habit.sample),
    );
  const clearAllData = () => {
    if (!window.confirm("Are you sure? This will permanently delete all Daily Life data.")) return;
    [STORAGE_KEY, THEME_KEY, TEMPLATE_OVERRIDE_KEY, CUSTOM_TEMPLATE_KEY, LAYOUT_KEY, LAST_SAVED_KEY, VIEW_SETTINGS_KEY, ROW_ORDER_KEY].forEach((key) => localStorage.removeItem(key));
    setHabits([]);
    setMoods([]);
    setActivities([]);
    setPhotos([]);
    setMonthlyCapsules([]);
    setTheme(buildReadableTheme(defaultTheme));
    setTemplateOverrides({});
    setCustomTemplates(normalizeCustomTemplates([]));
    setLayout(normalizeLayout(defaultLayout));
    setLayoutHistory([]);
    setActiveTemplateName("");
    setDisplayFilter("all");
    setEditingHabitId("");
    setEditingActivityId("");
    setHabitGridHidden(false);
    setHistoryHidden(false);
    setAddHabitHidden(true);
    setHabitGridView("weekly");
    setMoodSlotOrder([1, 2]);
    markSaved();
  };
  const updateTheme = (key, value) =>
    setTheme((current) => {
      if (key.endsWith("Text")) {
        return { ...current, [key]: validTextColor(value, current[key]) };
      }
      return { ...current, [key]: value, [`${key}Text`]: readableTextForBackground(value) };
    });
  const updateSignal = (key, value) => {
    const nextValue = key === "signalImage" ? normalizeSignalImage(value) : value;
    setTheme((current) => ({ ...current, [key]: nextValue }));
  };
  const uploadBackdrop = async (file) => {
    if (!file) return;
    try {
      const image = await prepareBackdropImage(file);
      setTheme((current) => ({ ...current, signalImage: normalizeSignalImage(image) }));
    } catch {
      const image = await readFileAsDataUrl(file);
      setTheme((current) => ({ ...current, signalImage: normalizeSignalImage(image) }));
    }
  };
  const applyTemplate = (template) => {
    setActiveTemplateName(template.name);
    setTheme(buildReadableTheme(template.theme));
  };
  const lockTemplate = (templateName = activeTemplateName) => {
    if (!templateName) return;
    const targetTemplate = templates.find((template) => template.name === templateName);
    const visibleSignalImage = normalizeSignalImage(theme.signalImage);
    const templateSignalImage = normalizeSignalImage(targetTemplate?.theme?.signalImage);
    const themeToLock = {
      ...theme,
      signalImage: visibleSignalImage || templateSignalImage || defaultTheme.signalImage,
    };
    const lockedTheme = normalizeTheme(themeToLock);
    setTemplateOverrides((current) => {
      const next = { ...current, [templateName]: lockedTheme };
      localStorage.setItem(TEMPLATE_OVERRIDE_KEY, JSON.stringify(next));
      return next;
    });
    setActiveTemplateName(templateName);
    setTheme(lockedTheme);
    markSaved();
  };
  const renameCustomTemplate = (index, name) => {
    setCustomTemplates((current) =>
      normalizeCustomTemplates(current).map((slot, slotIndex) =>
        slotIndex === index ? { ...slot, name: String(name || "").slice(0, 24) } : slot,
      ),
    );
  };
  const lockCustomTemplate = (index) => {
    const name = customTemplates[index]?.name?.trim() || `Custom ${index + 1}`;
    const lockedTheme = normalizeTheme({
      ...theme,
      signalImage: normalizeSignalImage(theme.signalImage) || defaultTheme.signalImage,
    });
    setCustomTemplates((current) =>
      normalizeCustomTemplates(current).map((slot, slotIndex) =>
        slotIndex === index ? { ...slot, name, theme: lockedTheme } : slot,
      ),
    );
    setActiveTemplateName(name);
    setTheme(lockedTheme);
    markSaved();
  };
  const resetTheme = () => {
    setActiveTemplateName("");
    setTheme(buildReadableTheme(defaultTheme));
  };
  const resetThemeToLockedDefaults = () => {
    if (!window.confirm("Reset colors to the locked Daily Life defaults? Your habit data will stay saved.")) return;
    setActiveTemplateName("");
    setTemplateOverrides({});
    setCustomTemplates(normalizeCustomTemplates([]));
    localStorage.removeItem(TEMPLATE_OVERRIDE_KEY);
    localStorage.removeItem(CUSTOM_TEMPLATE_KEY);
    setTheme(buildReadableTheme(defaultTheme));
    markSaved();
    setBackupFallback({
      filename: "",
      message: "Theme reset to locked defaults.",
      json: "",
    });
  };
  const monthName = month.toLocaleDateString(undefined, { month: "long" });
  const monthLabel = `${monthName} ${month.getFullYear()}`;
  const longMonthLabel = monthName.length >= 8;

  return (
    <main className="widget-shell notion-embed-mode" style={themeStyle(theme)}>
      <section className="desktop-window">
        <div className="title-bar">
          <div className="window-buttons">
            <span />
            <span />
            <span />
          </div>
          <div className="window-title">
            <Icon size={15}>✦</Icon> DailyLife.exe
          </div>
          <div className="window-clock">{new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div>
        </div>

        <EditablePanel id="header" label="Header" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
          <div className="toolbar">
            <div>
              <h1>Daily Life</h1>
            </div>
            <div className="title-controls">
              <div className="month-controls">
                <Button className="header-control-button prev-month-button" variant="soft" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month">
                  <Icon size={16}>−</Icon>
                </Button>
                <span className={`month-label ${longMonthLabel ? "long-month-label" : ""}`}>{monthLabel}</span>
                <Button className="header-control-button next-month-button" variant="soft" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month">
                  <Icon size={16}>＋</Icon>
                </Button>
                <Button className="header-control-button today-month-button" variant="soft" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
                  This month
                </Button>
              </div>
              <label className="display-filter">
                <span>Display</span>
                <select value={displayFilter} onChange={(event) => setDisplayFilter(event.target.value)}>
                  <option value="all">All</option>
                  <option value="moods">Moods</option>
                  <option value="habits">Habits</option>
                  <option value="activities">Activities</option>
                </select>
              </label>
            </div>
          </div>
        </EditablePanel>

        <nav className="app-tabs" aria-label="Daily Life sections">
          {[
            ["today", "Today"],
            ["calendar", "Calendar"],
            ["stats", "Stats"],
            ["add", "Add"],
            ["design", "Design"],
          ].map(([id, label]) => (
            <button
              className={activeTab === id ? "active" : ""}
              key={id}
              onClick={() => setActiveTab(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </nav>

        <div className={`tab-content tab-content-${activeTab}`}>
          {activeTab === "today" && (
            <EditablePanel id="today" label="Today Check-In" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
              <TodayCheckIn
                habits={habits.filter((habit) => !habit.hidden)}
                activities={activities}
                moods={moods}
                moodCategories={moodCategories}
                hidden={false}
                onToggleHidden={() => setActiveTab("calendar")}
                onToggleHabit={toggleDay}
                onToggleActivity={toggleActivityDay}
                onMoodChange={updateMood}
                deps={{
                  isActiveOn,
                  renderHabitIcon: (id, color, className = "") => <HabitIcon id={id} color={color} className={className} />,
                  toKey,
                }}
              />
            </EditablePanel>
          )}

          {activeTab === "calendar" && (
            <EditablePanel id="grid" label="Calendar" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
              <section className="habit-list calendar-tab-panel">
                <div className="habit-grid-controls" aria-label="Habit grid view">
                  <div className="view-switch" role="group" aria-label="Habit grid view mode">
                    <button
                      className={habitGridView === "monthly" ? "active" : ""}
                      onClick={() => setHabitGridView("monthly")}
                      type="button"
                    >
                      Monthly
                    </button>
                    <button
                      className={habitGridView === "weekly" ? "active" : ""}
                      onClick={() => setHabitGridView("weekly")}
                      type="button"
                    >
                      Weekly
                    </button>
                  </div>
                </div>
                <HabitGrid
                  habits={displayedHabits}
                  activities={displayedActivities}
                  moods={moods}
                  month={month}
                  viewMode={habitGridView}
                  onToggle={toggleDay}
                  onToggleActivity={toggleActivityDay}
                  onMoodChange={updateMood}
                  moodCategories={moodCategories}
                  onToggleHidden={toggleHidden}
                  onToggleActivityHidden={toggleActivityHidden}
                  onEditHabit={startEditingHabit}
                  onEditActivity={startEditingActivity}
                  onReorderMoodSlot={reorderMoodSlots}
                  onReorderHabit={reorderHabits}
                  onReorderActivity={reorderActivities}
                  todayMarkerColor={theme.todayMarkerColor}
                  todayMarkerIcon={theme.todayMarkerIcon}
                  showMoodRows={showMoodRows}
                  moodSlotOrder={moodSlotOrder}
                  moodFilter={moodFilter}
                  deps={{
                    addDays,
                    isActiveOn,
                    canEditHabitOn,
                    monthDays,
                    rangeDays,
                    renderHabitIcon: (id, color, className = "") => <HabitIcon id={id} color={color} className={className} />,
                    specificDaysLabel,
                    stampFor,
                    startOfWeek,
                    toKey,
                  }}
                />
              </section>
            </EditablePanel>
          )}

          {activeTab === "stats" && (
            <EditablePanel id="history" label="Stats" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
              <PreviousMonths
                habits={displayedHabits.length ? displayedHabits : habits.filter((habit) => !habit.hidden)}
                moods={moods}
                activities={activities}
                month={month}
                hidden={false}
                onToggleHidden={() => setActiveTab("today")}
              />
            </EditablePanel>
          )}

          {activeTab === "add" && (
            <EditablePanel id="addHabit" label="Add Habits and Activities" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
              <div ref={addPanelScrollRef}>
                <AddItemPanel
                  onAddHabit={addHabit}
                  onAddActivity={addActivity}
                  onUpdateHabit={updateHabit}
                  onUpdateActivity={updateActivity}
                  onCancelEdit={() => {
                    setEditingHabitId("");
                    setEditingActivityId("");
                  }}
                  editingHabit={habits.find((habit) => habit.id === editingHabitId)}
                  editingActivity={activities.find((activity) => activity.id === editingActivityId)}
                  itemCount={visibleRowTotal}
                  hidden={false}
                  onToggleHidden={() => setActiveTab("today")}
                  deps={{
                    Button,
                    Icon,
                    IconColorSelect,
                    IconSelect,
                    MAX_HABITS,
                    defaultIcon,
                    defaultIconColor,
                    icons,
                    toKey,
                    weekdayOptions,
                  }}
                />
              </div>
            </EditablePanel>
          )}

          {activeTab === "design" && (
            <EditablePanel id="colors" label="Design" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
              <ColorStudio
                theme={theme}
                templates={templates}
                activeTemplateName={activeTemplateName}
                onChange={updateTheme}
                onSignalChange={updateSignal}
                onBackdropUpload={uploadBackdrop}
                onTemplate={applyTemplate}
                onLockTemplate={lockTemplate}
                customTemplateSlots={customTemplates}
                onLockCustomTemplate={lockCustomTemplate}
                onRenameCustomTemplate={renameCustomTemplate}
                onReset={resetTheme}
                activePanel={activeDesignPanel}
                onActivePanelChange={setActiveDesignPanel}
                collapsedPanels={designCollapsedPanels}
                onCollapsedPanelsChange={setDesignCollapsedPanels}
                utilitySlot={
                  <DevPanel
                    open={devOpen}
                    onToggleOpen={() => setDevOpen((value) => !value)}
                    onExportBackup={exportBackup}
                    onImportBackup={importBackup}
                    onImportBackupText={importBackupText}
                    onExportThemeBackup={exportThemeBackup}
                    onImportThemeBackup={importThemeBackup}
                    onResetTheme={resetThemeToLockedDefaults}
                    onClearAll={clearAllData}
                    fallback={backupFallback}
                    onDismissFallback={() => setBackupFallback(null)}
                  />
                }
                deps={{
                  Button,
                  backgroundImages: window.HabitTrackerBackgroundImages || [],
                  IconColorSelect,
                  IconSelect,
                  colorSectionGroups,
                  defaultTheme,
                  gradientById,
                  gradients,
                  safeTextForBackground,
                  textColors,
                  validTextColor,
                }}
              />
            </EditablePanel>
          )}
        </div>

        <EditablePanel id="footer" label="Footer / Bottom Controls" layout={layout} editMode={layoutEditMode} onLayoutChange={updateLayoutPanel} onLayoutEditStart={rememberLayout}>
          <div className="footer-row" aria-hidden="true" />
        </EditablePanel>
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
