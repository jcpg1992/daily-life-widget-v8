function TodayCheckIn({
  habits,
  activities,
  moods,
  moodCategories,
  hidden,
  onToggleHidden,
  onToggleHabit,
  onToggleActivity,
  onMoodChange,
  deps,
}) {
  const [openMoodPicker, setOpenMoodPicker] = React.useState(null);
  const [dustBursts, setDustBursts] = React.useState([]);
  const { isActiveOn, renderHabitIcon, toKey } = deps;
  const today = new Date();
  const todayKey = toKey(today);
  const activeHabits = habits.filter((habit) => isActiveOn(habit, today));
  const visibleActivities = activities.filter((activity) => !activity.hidden);
  const moodOptions = React.useMemo(() => buildTodayMoodOptions(moodCategories), [moodCategories]);
  const todayMoods = [1, 2].map((slot) => {
    const entry = moods.find((mood) => mood.date === todayKey && mood.slot === slot);
    const value = entry ? `${entry.category}|${entry.emotion}` : "";
    return moodOptions.find((option) => option.value === value) || null;
  });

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

  const triggerDust = (group, itemId) => {
    const id = `${group}-${itemId}-${todayKey}-${Date.now()}`;
    setDustBursts((current) => [...current, id]);
    window.setTimeout(() => {
      setDustBursts((current) => current.filter((item) => item !== id));
    }, 720);
  };

  return (
    <section className={`today-panel ${hidden ? "collapsed-section" : ""}`}>
      <div className="today-top">
        <strong>Today</strong>
        <span>{today.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
      </div>
      {!hidden && (
        <div className="today-content">
          <div className="today-moods">
            {todayMoods.map((mood, index) => (
              <div className="today-mood-chip" key={`today-mood-${index}`}>
                <span>Mood {index + 1}</span>
                <button
                  className={`today-mood-button ${mood ? "selected" : ""}`}
                  onClick={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const slot = index + 1;
                    setOpenMoodPicker((currentPicker) =>
                      currentPicker?.slot === slot
                        ? null
                        : {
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
                  style={mood ? { "--mood-cell-bg": mood.background || mood.color || "#c6cdbb" } : undefined}
                  title={mood ? mood.name : `Choose mood ${index + 1}`}
                  type="button"
                >
                  {mood ? (
                    <>
                      <TodayMoodIcon mood={mood} />
                      <strong>{mood.name}</strong>
                    </>
                  ) : (
                    <em>Not set</em>
                  )}
                </button>
              </div>
            ))}
          </div>

          <TodayChecklist
            emptyText="No active habits today."
            items={activeHabits}
            label="Habits"
            onToggle={(id) => onToggleHabit(id, todayKey)}
            renderHabitIcon={renderHabitIcon}
            dustBursts={dustBursts}
            burstGroup="habits"
            onSparkle={triggerDust}
            todayKey={todayKey}
          />
          <TodayChecklist
            emptyText="No activities yet."
            items={visibleActivities}
            label="Activities"
            onToggle={(id) => onToggleActivity(id, todayKey)}
            renderHabitIcon={renderHabitIcon}
            dustBursts={dustBursts}
            burstGroup="activities"
            onSparkle={triggerDust}
            todayKey={todayKey}
          />
        </div>
      )}
      {openMoodPicker && ReactDOM.createPortal(
        <TodayMoodPickerMenu
          categories={moodCategories}
          other={moods.find((entry) => entry.date === todayKey && entry.slot !== openMoodPicker.slot)}
          position={openMoodPicker.rect}
          onClose={() => setOpenMoodPicker(null)}
          onPick={(value) => {
            onMoodChange(todayKey, openMoodPicker.slot, value);
            setOpenMoodPicker(null);
          }}
        />,
        document.body,
      )}
    </section>
  );
}

function TodayChecklist({ emptyText, items, label, onToggle, renderHabitIcon, dustBursts, burstGroup, onSparkle, todayKey }) {
  return (
    <div className="today-checklist">
      <h3>{label}</h3>
      {items.length ? (
        <div className="today-check-grid">
          {items.map((item) => {
            const complete = Boolean(item.completed?.[todayKey]);
            const burstId = dustBursts.find((id) => id.startsWith(`${burstGroup}-${item.id}-${todayKey}-`));
            return (
              <button
                className={`today-check-item ${complete ? "complete" : ""}`}
                key={item.id}
                onClick={() => {
                  if (!complete) onSparkle(burstGroup, item.id);
                  onToggle(item.id);
                }}
                type="button"
              >
                <span className="today-check-box" aria-hidden="true">
                  {complete ? "✓" : ""}
                  {burstId && (
                    <span className="fairy-dust" aria-hidden="true">
                      {Array.from({ length: 20 }, (_, index) => (
                        <i key={`${burstId}-${index}`} style={{ "--i": index }} />
                      ))}
                    </span>
                  )}
                </span>
                {renderHabitIcon(item.icon, item.iconColor)}
                <span className="today-check-name">{item.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="today-empty">{emptyText}</p>
      )}
    </div>
  );
}

function buildTodayMoodOptions(categories) {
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

function TodayMoodIcon({ mood }) {
  if (!mood?.src) return <span className="summary-mood-fallback" aria-hidden="true" title={mood?.name || "Mood"} />;
  return (
    <span
      aria-hidden="true"
      className="mood-svg-icon mood-mask-icon today-mood-icon"
      style={{
        "--mood-icon-color": "#000000",
        "--mood-cell-bg": mood.background || mood.color || "#c6cdbb",
        "--mood-icon-src": `url("${mood.src}")`,
      }}
      title={mood.name}
    />
  );
}

function todayCategoryPreviewMood(category) {
  const previewNames = {
    "High Energy + Pleasant": "Enthusiastic",
    "Low Energy + Pleasant": "Calm",
    "High Energy + Unpleasant": "Frustrated",
    "Low Energy + Unpleasant": "Sad",
  };
  return category.emotions.find((emotion) => emotion.name === previewNames[category.name]) || category.emotions[0];
}

function TodayMoodPickerMenu({ categories, other, position, onClose, onPick }) {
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
  const isDuplicate = (categoryName, emotionName) =>
    other?.category === categoryName && other?.emotion === emotionName;
  const selectedCategory = categories.find((category) => category.name === selectedCategoryName);

  return (
    <div
      className="mood-picker-menu"
      role="dialog"
      aria-label="Choose today's mood"
      style={{ left: `${left}px`, top: `${top}px`, width: `${width}px`, maxHeight: `${height}px` }}
    >
      <button className="mood-picker-clear" onClick={() => onPick("")} type="button">
        Clear mood
      </button>
      <button className="mood-picker-close" onClick={onClose} type="button" aria-label="Close mood picker">
        ×
      </button>
      {!selectedCategory ? (
        <div className="mood-category-grid">
          {categories.map((category) => {
            const previewMood = todayCategoryPreviewMood(category);
            return (
              <button
                className="mood-category-option"
                key={category.name}
                onClick={() => setSelectedCategoryName(category.name)}
                style={{ "--mood-cell-bg": category.background || category.color }}
                type="button"
              >
                <TodayMoodIcon mood={previewMood} />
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
            <TodayMoodIcon mood={todayCategoryPreviewMood(selectedCategory)} />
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
                <TodayMoodIcon mood={emotion} />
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
  TodayCheckIn,
};
