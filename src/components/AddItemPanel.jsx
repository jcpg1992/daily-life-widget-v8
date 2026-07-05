function AddItemPanel({
  onAddHabit,
  onAddActivity,
  onUpdateHabit,
  onUpdateActivity,
  onCancelEdit,
  editingHabit,
  editingActivity,
  itemCount,
  hidden,
  onToggleHidden,
  deps,
}) {
  const {
    Button,
    Icon,
    IconColorSelect,
    IconSelect,
    MAX_HABITS,
    defaultIcon,
    defaultIconColor,
    icons,
    toKey,
  } = deps;

  const [mode, setMode] = React.useState("habit");
  const [form, setForm] = React.useState({
    name: "",
    icon: defaultIcon,
    iconColor: defaultIconColor,
    timesPerWeek: 3,
  });
  const full = itemCount >= MAX_HABITS && !editingHabit && !editingActivity;
  const isHabit = mode === "habit";
  const isEditing = Boolean(editingHabit || editingActivity);
  const editingItem = editingHabit || editingActivity;
  const editingType = editingHabit ? "habit" : editingActivity ? "activity" : "";

  React.useEffect(() => {
    if (!editingItem) return;
    setMode(editingType || "habit");
    setForm({
      name: editingItem.name || "",
      icon: editingItem.icon || defaultIcon,
      iconColor: editingItem.iconColor || defaultIconColor,
      timesPerWeek: Number(editingItem.timesPerWeek || 3),
    });
  }, [editingItem, editingType, defaultIcon, defaultIconColor]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim() || full) return;
    if (editingHabit) {
      onUpdateHabit(editingHabit.id, {
        name: form.name.trim(),
        icon: form.icon,
        iconColor: form.iconColor,
        timesPerWeek: Number(form.timesPerWeek),
        useSpecificDays: false,
        specificDays: [],
      });
      return;
    }
    if (editingActivity) {
      onUpdateActivity(editingActivity.id, {
        name: form.name.trim(),
        icon: form.icon,
        iconColor: form.iconColor,
      });
      return;
    }
    const baseItem = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      icon: form.icon,
      iconColor: form.iconColor,
      completed: {},
      hidden: false,
    };
    if (isHabit) {
      onAddHabit({
        ...baseItem,
        timesPerWeek: Number(form.timesPerWeek),
        useSpecificDays: false,
        specificDays: [],
        startDate: toKey(new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
      });
    } else {
      onAddActivity(baseItem);
    }
    setForm((current) => {
      const index = icons.findIndex((icon) => icon.id === current.icon);
      return { ...current, name: "", icon: icons[(index + 1) % icons.length]?.id || defaultIcon };
    });
  }

  return (
    <form className={`form-panel ${hidden ? "collapsed-section" : ""}`} onSubmit={submit}>
      <div className="form-heading">
        <div>
          <strong>{editingHabit ? "Edit Habit" : editingActivity ? "Edit Activity" : "Add Habits and Activities"}</strong>
        </div>
        {!hidden && full && <p>Limit reached. Use the row minus buttons or clear the board to start fresh.</p>}
      </div>
      {!hidden && (
        <>
          <div className="add-mode-switch" role="tablist" aria-label="Choose what to add">
            <button className={`add-habit-mode ${isHabit ? "active" : ""}`} disabled={isEditing && !editingHabit} onClick={() => setMode("habit")} type="button">
              {editingHabit ? "Edit Habit" : "Add Habit"}
            </button>
            <button className={`add-activity-mode ${!isHabit ? "active" : ""}`} disabled={isEditing && !editingActivity} onClick={() => setMode("activity")} type="button">
              {editingActivity ? "Edit Activity" : "Add Activity"}
            </button>
          </div>
          <div className="form-row main">
            <label>
              <span>{editingHabit ? "Habit Name" : editingActivity ? "Activity Name" : isHabit ? "Habit" : "Activity"}</span>
              <input
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder={isHabit ? "Hydrate, journal, read..." : "Video games, music, movie night..."}
                disabled={full}
              />
            </label>
            <label className="icon-picker">
              <span>Icon</span>
              <IconSelect disabled={full} value={form.icon} color={form.iconColor} onChange={(icon) => update("icon", icon)} />
            </label>
            <label className="icon-color-picker">
              <span>Icon Color</span>
              <IconColorSelect disabled={full} icon={form.icon} value={form.iconColor} onChange={(color) => update("iconColor", color)} />
            </label>
          </div>
          {isHabit && (
            <div className="form-row options lite-options">
              <label>
                <span>Weekly Goal</span>
                <select value={form.timesPerWeek} onChange={(event) => update("timesPerWeek", event.target.value)} disabled={full}>
                  {Array.from({ length: 7 }, (_, index) => index + 1).map((value) => (
                    <option value={value} key={value}>
                      {value === 7 ? "Daily" : `${value}x per week`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className="form-actions">
            <Button className="add-button" type="submit" disabled={full}>
              <Icon size={18}>{isEditing ? "✓" : "＋"}</Icon> {editingHabit ? "Save habit" : editingActivity ? "Save activity" : isHabit ? "Add habit" : "Add activity"}
            </Button>
            {isEditing && (
              <Button variant="ghost" type="button" onClick={onCancelEdit}>
                Cancel edit
              </Button>
            )}
          </div>
        </>
      )}
    </form>
  );
}

window.HabitTrackerComponents = {
  ...(window.HabitTrackerComponents || {}),
  AddItemPanel,
};
