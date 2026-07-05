function HabitGrid({
  habits,
  activities,
  moods,
  month,
  viewMode,
  onToggle,
  onToggleActivity,
  onMoodChange,
  moodCategories,
  onToggleHidden,
  onToggleActivityHidden,
  onEditHabit,
  onEditActivity,
  onReorderMoodSlot,
  onReorderHabit,
  onReorderActivity,
  todayMarkerIcon,
  todayMarkerColor,
  showMoodRows = true,
  moodSlotOrder = [1, 2],
  moodFilter = "",
  deps,
}) {
  const [dustBursts, setDustBursts] = React.useState([]);
  const [openMoodPicker, setOpenMoodPicker] = React.useState(null);
  const [draggingRow, setDraggingRow] = React.useState(null);
  const [dropTargetRow, setDropTargetRow] = React.useState(null);
  const dragRowRef = React.useRef(null);
  const {
    addDays,
    canEditHabitOn,
    isActiveOn,
    monthDays,
    rangeDays,
    renderHabitIcon,
    specificDaysLabel,
    stampFor,
    startOfWeek,
    toKey,
  } = deps;
  const todayKey = toKey(new Date());
  const sameMonthAsToday =
    month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth();
  const weekReference = sameMonthAsToday ? new Date() : month;
  const days = viewMode === "weekly" ? rangeDays(startOfWeek(weekReference), addDays(startOfWeek(weekReference), 6)) : monthDays(month);
  const markerColor = "#000000";
  const boardLabel =
    viewMode === "weekly"
      ? `Weekly habit tracker board, week of ${days[0].toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
      : "Monthly habit tracker board";
  const triggerDust = (habitId, key) => {
    const id = `${habitId}-${key}-${Date.now()}`;
    setDustBursts((current) => [...current, id]);
    window.setTimeout(() => {
      setDustBursts((current) => current.filter((item) => item !== id));
    }, 720);
  };
  const moodOptions = React.useMemo(() => buildMoodOptions(moodCategories), [moodCategories]);
  const orderedMoodSlots = React.useMemo(() => {
    const clean = (Array.isArray(moodSlotOrder) ? moodSlotOrder : [1, 2]).filter((slot) => slot === 1 || slot === 2);
    return [...new Set([...clean, 1, 2])].slice(0, 2);
  }, [moodSlotOrder]);
  const visibleRowCount = (showMoodRows ? orderedMoodSlots.length : 0) + habits.length + activities.length;
  const densityClass = visibleRowCount >= 10 ? "grid-ultra-compact" : visibleRowCount >= 7 ? "grid-compact" : "";

  const startRowDrag = (row) => (event) => {
    dragRowRef.current = row;
    setDraggingRow(row);
    setDropTargetRow(null);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", JSON.stringify(row));
  };
  const sameRow = (left, right) => left?.type === right?.type && String(left?.id) === String(right?.id);
  const allowRowDrop = (target) => (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const source = dragRowRef.current;
    if (source?.type === target.type && !sameRow(source, target)) setDropTargetRow(target);
  };
  const dropRowOn = (target) => (event) => {
    event.preventDefault();
    let source = dragRowRef.current;
    if (!source) {
      try {
        source = JSON.parse(event.dataTransfer.getData("text/plain"));
      } catch {
        source = null;
      }
    }
    dragRowRef.current = null;
    setDraggingRow(null);
    setDropTargetRow(null);
    if (!source || source.type !== target.type || source.id === target.id) return;
    if (target.type === "mood") onReorderMoodSlot?.(Number(source.id), Number(target.id));
    if (target.type === "habit") onReorderHabit?.(source.id, target.id);
    if (target.type === "activity") onReorderActivity?.(source.id, target.id);
  };
  const endRowDrag = () => {
    dragRowRef.current = null;
    setDraggingRow(null);
    setDropTargetRow(null);
  };
  const rowDragClass = (row) =>
    `${sameRow(draggingRow, row) ? "is-dragging-row" : ""} ${sameRow(dropTargetRow, row) ? "is-drop-target-row" : ""}`;

  const rowGrabber = (row, label) => (
    <span
      className={`row-grabber ${sameRow(draggingRow, row) ? "is-grabbing" : ""}`}
      draggable
      onDragStart={startRowDrag(row)}
      onDragEnd={endRowDrag}
      onDragOver={allowRowDrop(row)}
      onDrop={dropRowOn(row)}
      role="button"
      tabIndex={0}
      title={label}
      aria-label={label}
    >
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );

  React.useEffect(() => {
    if (!openMoodPicker) return undefined;
    const close = () => setOpenMoodPicker(null);
    const closeOnEscape = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("resize", close);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMoodPicker]);

  const renderMoodRows = () => (
    orderedMoodSlots.map((slot) => (
      <React.Fragment key={`mood-${slot}`}>
        <div className={`habit-name-cell mood-name-cell ${rowDragClass({ type: "mood", id: slot })}`} onDragOver={allowRowDrop({ type: "mood", id: slot })} onDrop={dropRowOn({ type: "mood", id: slot })}>
          {rowGrabber({ type: "mood", id: slot }, `Drag to reorder Mood ${slot}`)}
          <span className="inline-delete mood-row-control" aria-hidden="true">−</span>
          <div>
            <strong>Mood {slot}</strong>
          </div>
        </div>
        {days.map((day, dayIndex) => {
          const key = toKey(day);
          const current = moods.find((entry) => entry.date === key && entry.slot === slot);
          const currentValue = current ? `${current.category}|${current.emotion}` : "";
          const selectedMood = moodOptions.find((option) => option.value === currentValue);
          const visibleMood = moodFilter && selectedMood?.value !== moodFilter ? null : selectedMood;
          const pickerId = `${slot}-${key}`;
          return (
            <div
              className={`mood-cell ${visibleMood ? "mood-filled" : ""} ${dayIndex === 0 ? "first-day" : ""} ${dayIndex === days.length - 1 ? "last-day" : ""}`}
              key={`mood-${slot}-${key}`}
              style={visibleMood ? { "--mood-cell-bg": visibleMood.background || visibleMood.color || "#c6cdbb" } : undefined}
            >
              <button
                className={`mood-picker-button ${visibleMood ? "selected" : ""}`}
                style={visibleMood ? { "--mood-cell-bg": visibleMood.background || visibleMood.color || "#c6cdbb" } : undefined}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setOpenMoodPicker((currentPicker) =>
                    currentPicker?.id === pickerId
                      ? null
                      : {
                          id: pickerId,
                          date: key,
                          slot,
                          rect: {
                            left: rect.left,
                            top: rect.top,
                            bottom: rect.bottom,
                            width: rect.width,
                          },
                        },
                  );
                }}
                type="button"
                aria-label={`Mood ${slot} for ${key}`}
                title={selectedMood ? selectedMood.name : `Choose mood ${slot}`}
              >
                {visibleMood ? (
                  <MoodIcon mood={visibleMood} />
                ) : (
                  <span className="mood-empty-dot" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </React.Fragment>
    ))
  );

  return (
    <section className={`dashboard-board ${viewMode === "weekly" ? "weekly-focus-board" : "monthly-overview-board"} ${densityClass}`} aria-label={boardLabel}>
      <div className="board-main">
        <div className="tracker-table-wrap">
          <div className="tracker-table" style={{ "--days": days.length }}>
            <div className="corner-cell">
              <span>Moods, Habits</span>
              <span>&amp; Activities</span>
            </div>
            {days.map((day) => {
              const key = toKey(day);
              const today = key === todayKey;
              return (
                <div className={`day-head ${today ? "today-column" : ""}`} key={key}>
                  {today && renderHabitIcon(todayMarkerIcon, markerColor, "today-marker-icon")}
                  <strong>{day.getDate()}</strong>
                  <span>{day.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}</span>
                </div>
              );
            })}

            {showMoodRows && renderMoodRows()}

            {habits.map((habit, habitIndex) => {
              return (
                <React.Fragment key={habit.id}>
                  <div className={`habit-name-cell ${rowDragClass({ type: "habit", id: habit.id })}`} onDragOver={allowRowDrop({ type: "habit", id: habit.id })} onDrop={dropRowOn({ type: "habit", id: habit.id })}>
                    {rowGrabber({ type: "habit", id: habit.id }, `Drag to reorder ${habit.name}`)}
                    <button className="inline-delete" onClick={() => onToggleHidden(habit.id)} aria-label={`${habit.hidden ? "Show" : "Hide"} ${habit.name}`}>
                      {habit.hidden ? "+" : "−"}
                    </button>
                    {renderHabitIcon(habit.icon, habit.iconColor)}
                    <div title={habit.name}>
                      <strong>{habit.name}</strong>
                      <small>{Number(habit.timesPerWeek) === 7 ? "Daily" : `${habit.timesPerWeek}x weekly`}{specificDaysLabel(habit)}</small>
                    </div>
                    <button className="row-edit-button" onClick={() => onEditHabit?.(habit.id)} type="button" aria-label={`Edit ${habit.name}`}>
                      Edit
                    </button>
                  </div>
                  {days.map((day, dayIndex) => {
                    const key = toKey(day);
                    const active = canEditHabitOn ? canEditHabitOn(habit, day) : isActiveOn(habit, day);
                    const complete = habit.completed[key];
                    const stamp = stampFor(habit, key);
                    const burstId = dustBursts.find((id) => id.startsWith(`${habit.id}-${key}-`));
                    return (
                      <button
                        key={`${habit.id}-${key}`}
                        className={`vibe-cell ${complete ? "complete" : ""} ${!active ? "inactive" : ""} ${habitIndex === 0 ? "first-row" : ""} ${habitIndex === habits.length - 1 ? "last-row" : ""} ${dayIndex === 0 ? "first-day" : ""} ${dayIndex === days.length - 1 ? "last-day" : ""} hue-${stamp.hue} shape-${stamp.shape}`}
                        style={{ "--habit-icon-color": habit.iconColor }}
                        onClick={() => {
                          if (!active) return;
                          if (!complete) triggerDust(habit.id, key);
                          onToggle(habit.id, key);
                        }}
                        aria-disabled={!active}
                        aria-label={`${habit.name} ${key} ${complete ? "complete" : "not complete"}`}
                      >
                        {complete && renderHabitIcon(habit.icon, habit.iconColor, "cell-icon-image")}
                        {burstId && (
                          <span className="fairy-dust" aria-hidden="true">
                            {Array.from({ length: 20 }, (_, index) => (
                              <i key={`${burstId}-${index}`} style={{ "--i": index }} />
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
            {activities.map((activity, activityIndex) => (
              <React.Fragment key={activity.id}>
                <div className={`habit-name-cell activity-name-cell ${rowDragClass({ type: "activity", id: activity.id })}`} onDragOver={allowRowDrop({ type: "activity", id: activity.id })} onDrop={dropRowOn({ type: "activity", id: activity.id })}>
                  {rowGrabber({ type: "activity", id: activity.id }, `Drag to reorder ${activity.name}`)}
                  <button className="inline-delete" onClick={() => onToggleActivityHidden(activity.id)} aria-label={`${activity.hidden ? "Show" : "Hide"} ${activity.name}`}>
                    {activity.hidden ? "+" : "−"}
                  </button>
                  {renderHabitIcon(activity.icon, activity.iconColor)}
                  <div title={activity.name}>
                    <strong>{activity.name}</strong>
                    <small>Activity</small>
                  </div>
                  <button className="row-edit-button" onClick={() => onEditActivity?.(activity.id)} type="button" aria-label={`Edit ${activity.name}`}>
                    Edit
                  </button>
                </div>
                {days.map((day, dayIndex) => {
                  const key = toKey(day);
                  const complete = activity.completed?.[key];
                  const stamp = stampFor(activity, key);
                  const burstId = dustBursts.find((id) => id.startsWith(`${activity.id}-${key}-`));
                  return (
                    <button
                      key={`${activity.id}-${key}`}
                      className={`vibe-cell activity-cell ${complete ? "complete" : ""} ${habitIndexClass(habits.length, activities.length, activityIndex, dayIndex, days.length)} hue-${stamp.hue} shape-${stamp.shape}`}
                      style={{ "--habit-icon-color": activity.iconColor }}
                      onClick={() => {
                        if (!complete) triggerDust(activity.id, key);
                        onToggleActivity(activity.id, key);
                      }}
                      aria-label={`${activity.name} ${key} ${complete ? "complete" : "not complete"}`}
                    >
                      {complete && renderHabitIcon(activity.icon, activity.iconColor, "cell-icon-image")}
                      {burstId && (
                        <span className="fairy-dust" aria-hidden="true">
                          {Array.from({ length: 20 }, (_, index) => (
                            <i key={`${burstId}-${index}`} style={{ "--i": index }} />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      {openMoodPicker && ReactDOM.createPortal(
        <MoodPickerMenu
          categories={moodCategories}
          other={moods.find((entry) => entry.date === openMoodPicker.date && entry.slot !== openMoodPicker.slot)}
          position={openMoodPicker.rect}
          onClose={() => setOpenMoodPicker(null)}
          onPick={(value) => {
            onMoodChange(openMoodPicker.date, openMoodPicker.slot, value);
            setOpenMoodPicker(null);
          }}
        />,
        document.body,
      )}
    </section>
  );
}

function habitIndexClass(habitCount, activityCount, activityIndex, dayIndex, dayCount) {
  return `${habitCount === 0 && activityIndex === 0 ? "first-row" : ""} ${activityIndex === activityCount - 1 ? "last-row" : ""} ${dayIndex === 0 ? "first-day" : ""} ${dayIndex === dayCount - 1 ? "last-day" : ""}`;
}

function buildMoodOptions(categories) {
  return categories.flatMap((category) =>
    category.emotions.map((emotion) => ({
      category: category.name,
      name: emotion.name,
      slug: emotion.slug,
      src: emotion.src,
      color: emotion.color || category.color,
      background: emotion.background || category.background,
      value: `${category.name}|${emotion.name}`,
    })),
  );
}

function MoodIcon({ mood, className = "" }) {
  if (!mood?.src) return <span className={`mood-icon-fallback ${className}`} aria-hidden="true" title={mood?.name || "Mood"} />;
  return (
    <span
      aria-hidden="true"
      className={`mood-svg-icon mood-mask-icon ${className}`}
      style={{
        "--mood-icon-color": "#000000",
        "--mood-cell-bg": mood.background || mood.color || "#c6cdbb",
        "--mood-icon-src": `url("${mood.src}")`,
      }}
      title={mood.name}
    />
  );
}

function categoryPreviewMood(category) {
  const previewNames = {
    "High Energy + Pleasant": "Enthusiastic",
    "Low Energy + Pleasant": "Calm",
    "High Energy + Unpleasant": "Frustrated",
    "Low Energy + Unpleasant": "Sad",
  };
  return category.emotions.find((emotion) => emotion.name === previewNames[category.name]) || category.emotions[0];
}

function MoodPickerMenu({ categories, other, position, onClose, onPick }) {
  const [selectedCategoryName, setSelectedCategoryName] = React.useState("");
  const viewport = window.visualViewport || { width: window.innerWidth, height: window.innerHeight, offsetLeft: 0, offsetTop: 0 };
  const viewportLeft = viewport.offsetLeft || 0;
  const viewportTop = viewport.offsetTop || 0;
  const width = Math.min(430, Math.max(330, viewport.width - 24));
  const height = Math.min(560, Math.max(360, viewport.height - 24));
  const left = Math.max(viewportLeft + 12, Math.min(position.left, viewportLeft + viewport.width - width - 12));
  const belowTop = position.bottom + 5;
  const aboveTop = position.top - height - 5;
  const top =
    belowTop + height <= viewportTop + viewport.height - 12
      ? belowTop
      : aboveTop >= viewportTop + 12
        ? aboveTop
        : viewportTop + 12;
  const menuStyle = {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    maxHeight: `${height}px`,
  };
  const isDuplicate = (categoryName, emotionName) =>
    other?.category === categoryName && other?.emotion === emotionName;
  const selectedCategory = categories.find((category) => category.name === selectedCategoryName);

  return (
    <div className="mood-picker-menu" style={menuStyle} role="dialog" aria-label="Choose mood">
      <button className="mood-picker-clear" onClick={() => onPick("")} type="button">
        Clear mood
      </button>
      <button className="mood-picker-close" onClick={onClose} type="button" aria-label="Close mood picker">
        ×
      </button>
      {!selectedCategory ? (
        <div className="mood-category-grid">
          {categories.map((category) => {
            const previewMood = categoryPreviewMood(category);
            return (
              <button
                className="mood-category-option"
                key={category.name}
                onClick={() => setSelectedCategoryName(category.name)}
                style={{ "--mood-cell-bg": category.background || category.color }}
                type="button"
              >
                <MoodIcon mood={previewMood} />
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <section className="mood-picker-group selected-category" key={selectedCategory.name}>
          <button className="mood-picker-back" onClick={() => setSelectedCategoryName("")} type="button">
            ← Categories
          </button>
          <div className="mood-picker-heading">
            <MoodIcon mood={categoryPreviewMood(selectedCategory)} />
            <span>{selectedCategory.name}</span>
          </div>
          <div className="mood-picker-grid">
            {selectedCategory.emotions.map((emotion) => (
              <button
                className="mood-picker-option"
                disabled={isDuplicate(selectedCategory.name, emotion.name)}
                key={emotion.name}
                onClick={() => onPick(`${selectedCategory.name}|${emotion.name}`)}
                style={{ "--mood-cell-bg": emotion.background || selectedCategory.background || emotion.color || selectedCategory.color }}
                type="button"
              >
                <MoodIcon mood={emotion} />
                <span>{emotion.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

window.HabitTrackerComponents = {
  ...(window.HabitTrackerComponents || {}),
  HabitGrid,
};
