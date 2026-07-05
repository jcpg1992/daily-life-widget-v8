function PreviousMonthsSummary({
  month,
  habits,
  moods = [],
  activities = [],
  elapsedOnly = false,
  monthDays,
  toKey,
  startOfWeek,
  addDays,
  isActiveOn,
  iconById,
  defaultIcon,
  renderHabitIcon,
  moodCategories = [],
  habitSettingsForDate = (habit) => habit,
}) {
  const { useEffect, useRef, useState } = React;
  const CORKBOARD_TUNER_KEY = "daily-life-corkboard-award-tuner-v1";
  const CORKBOARD_FRAME_TUNER_KEY = "daily-life-corkboard-frame-tuner-v5";
  const CORKBOARD_GAP_COLOR_KEY = "daily-life-corkboard-gap-color-v1";
  const summaryAssetUrl = (path) => new URL(String(path || "").replace(/^\.\//, "").replace(/^\//, ""), window.location.href).href;
  const corkboardGapColors = [
    { name: "Black", value: "#000000" },
    { name: "Pale Sage", value: "#c6cdbb" },
    { name: "Ochre", value: "#c39c5d" },
    { name: "Green", value: "#7daf83" },
    { name: "Blue", value: "#7da4c3" },
    { name: "Royal Blue", value: "#456da8" },
    { name: "Brick", value: "#c17072" },
    { name: "Mauve", value: "#7c6f82" },
  ];
  const corkboardBadgePositions = {
    1: [{ x: 70.820893107992, y: 42.77371717395395, size: "small", scale: 14.234418620256356, rotate: 0 }],
    2: [
      { x: 37.765648322302056, y: 52.34440897438181, size: "small", scale: 14.651092110324212, rotate: -7 },
      { x: 70.91930985257858, y: 42.92039444292602, size: "small", scale: 14.2, rotate: 0 },
    ],
    3: [
      { x: 26.13074408890419, y: 60.72681668361023, size: "small", scale: 12.652081869630566, rotate: -5 },
      { x: 51.812401867841174, y: 43.765770864771824, size: "small", scale: 14.170511643252082, rotate: -6 },
      { x: 74.70132475169143, y: 60.32940056970616, size: "small", scale: 13.22980094174919, rotate: 0 },
    ],
    4: [
      { x: 22.378126399213304, y: 50.012438610251465, size: "small", scale: 13.246416755770301, rotate: 3 },
      { x: 51.821348844621774, y: 43.79153849310476, size: "small", scale: 12.2, rotate: -6 },
      { x: 74.3881805643705, y: 60.26399043624564, size: "small", scale: 14.6, rotate: 6 },
      { x: 50.98672372494597, y: 70.26876766782058, size: "small", scale: 13.23235722082936, rotate: 0 },
    ],
    5: [
      { x: 37.760535764141714, y: 40.54779051103989, size: "large", scale: 11.4, rotate: 0 },
      { x: 80.18709965773819, y: 66.67319245274838, size: "large", scale: 11.4, rotate: 2 },
      { x: 70.06423450026142, y: 40.15037439713583, size: "large", scale: 11, rotate: 7 },
      { x: 26.81966130101025, y: 70.99323444902726, size: "large", scale: 12, rotate: -18 },
      { x: 53.57367815407892, y: 68.51062256541208, size: "large", scale: 11.4, rotate: 0 },
    ],
    6: [
      { x: 18.502807313674214, y: 43.66666460195286, size: "large", scale: 10.8, rotate: -8 },
      { x: 44.959017653902976, y: 39.77872591156469, size: "large", scale: 11.4, rotate: 0 },
      { x: 68.11762798071128, y: 42.25340929415435, size: "large", scale: 11.4, rotate: 6 },
      { x: 26.584483625634526, y: 70.89016393569551, size: "large", scale: 11.4, rotate: 8 },
      { x: 53.28354047847953, y: 68.62063051714112, size: "large", scale: 11.4, rotate: -7 },
      { x: 80.50791268229965, y: 66.92987767344951, size: "large", scale: 11.4, rotate: -9 },
    ],
    7: [
      { x: 18.612727314121567, y: 43.56260302599294, size: "large", scale: 12.170718142671527, rotate: 8 },
      { x: 40.81656740448603, y: 40.38723836527316, size: "large", scale: 10.915585114307614, rotate: -5 },
      { x: 64.1183293597839, y: 39.463567995800375, size: "large", scale: 11.4, rotate: -1 },
      { x: 22.46887430655937, y: 71.49074788837846, size: "large", scale: 11.4, rotate: -10 },
      { x: 44.97179904930383, y: 71.88519081439797, size: "large", scale: 11.4, rotate: 7 },
      { x: 62.51426423697666, y: 61.22135693507688, size: "large", scale: 11.4, rotate: -9 },
      { x: 80.57948849654443, y: 71.70481741606744, size: "large", scale: 11.4, rotate: 0 },
    ],
  };
  const corkboardAlienHotspots = {
    1: { x: 53, y: 24, size: 13 },
    2: { x: 52, y: 24, size: 13 },
    3: { x: 53, y: 24, size: 13 },
    4: { x: 52, y: 24, size: 13 },
    5: { x: 53, y: 24, size: 13 },
    6: { x: 52, y: 24, size: 13 },
    7: { x: 52, y: 24, size: 13 },
  };
  const defaultCorkboardFrameTuning = {
    default: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    0: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    1: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    2: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    3: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    4: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    5: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    6: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
    7: { scale: 1.31, x: 0, y: 13.5, blueCrop: 100, frameHeight: 129 },
  };
  const corkboardFileForCount = (count) => {
    if (count <= 0) return "cb 0.png";
    const capped = Math.min(7, count);
    if (capped === 3) return "cm 03.png";
    return `cb ${String(capped).padStart(2, "0")}.png`;
  };
  const loadCorkboardTuning = () => {
    try {
      return JSON.parse(localStorage.getItem(CORKBOARD_TUNER_KEY) || "{}") || {};
    } catch {
      return {};
    }
  };
  const loadCorkboardFrameTuning = () => {
    try {
      return JSON.parse(localStorage.getItem(CORKBOARD_FRAME_TUNER_KEY) || "{}") || {};
    } catch {
      return {};
    }
  };
  const loadCorkboardGapColor = () => {
    try {
      return localStorage.getItem(CORKBOARD_GAP_COLOR_KEY) || "#7da4c3";
    } catch {
      return "#7da4c3";
    }
  };
  const [corkboardTuning, setCorkboardTuning] = useState(loadCorkboardTuning);
  const [corkboardFrameTuning, setCorkboardFrameTuning] = useState(loadCorkboardFrameTuning);
  const [corkboardGapColor, setCorkboardGapColor] = useState(loadCorkboardGapColor);
  const [activeBadgeIndex, setActiveBadgeIndex] = useState(0);
  const [showCorkboardTuner, setShowCorkboardTuner] = useState(false);
  const [tunerMessage, setTunerMessage] = useState("");
  const corkboardFrameRef = useRef(null);
  const dragStateRef = useRef(null);
  const isLocalPreview = (() => {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
      const requestedTuner =
        params.get("corkTune") === "1" ||
        params.get("tune") === "corkboard" ||
        hashParams.get("corkTune") === "1" ||
        (window.location.hash || "").includes("corkTune=1");
      if (requestedTuner) {
        localStorage.setItem("daily-life-corkboard-tuner-enabled", "1");
      }
      return (
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost" ||
        requestedTuner ||
        localStorage.getItem("daily-life-corkboard-tuner-enabled") === "1"
      );
    } catch {
      return false;
    }
  })();
  useEffect(() => {
    try {
      localStorage.setItem(CORKBOARD_TUNER_KEY, JSON.stringify(corkboardTuning));
    } catch {
      // Tuning is a temporary local-only helper, so a failed save should not break the widget.
    }
  }, [corkboardTuning]);
  useEffect(() => {
    try {
      localStorage.setItem(CORKBOARD_FRAME_TUNER_KEY, JSON.stringify(corkboardFrameTuning));
    } catch {
      // Tuning is a temporary local-only helper, so a failed save should not break the widget.
    }
  }, [corkboardFrameTuning]);
  useEffect(() => {
    try {
      localStorage.setItem(CORKBOARD_GAP_COLOR_KEY, corkboardGapColor);
    } catch {
      // This is a temporary preview-only color helper.
    }
  }, [corkboardGapColor]);
  useEffect(() => {
    const handlePointerMove = (event) => {
      const dragState = dragStateRef.current;
      if (!dragState || !corkboardFrameRef.current) return;
      event.preventDefault();
      const rect = corkboardFrameRef.current.getBoundingClientRect();
      setCorkboardTuning((currentTuning) => {
        const nextTuning = { ...currentTuning };
        const currentList = [...(nextTuning[dragState.count] || dragState.basePositions)];
        const current = { ...currentList[dragState.index] };
        if (dragState.mode === "move") {
          current.x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
          current.y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        } else {
          const delta = Math.max(event.clientX - dragState.startX, event.clientY - dragState.startY);
          current.scale = Math.max(5, Math.min(18, dragState.startScale + (delta / rect.width) * 100));
        }
        currentList[dragState.index] = current;
        nextTuning[dragState.count] = currentList;
        return nextTuning;
      });
    };
    const handlePointerUp = () => {
      dragStateRef.current = null;
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);
  const getCorkboardPositions = (badgeCount) => {
    const base = (corkboardBadgePositions[badgeCount] || corkboardBadgePositions[7]).map((position) => ({
      ...position,
      scale: position.scale || (position.size === "large" ? 11.4 : 10.4),
      rotate: position.rotate || 0,
    }));
    const tuned = corkboardTuning[badgeCount];
    if (!Array.isArray(tuned)) return base;
    return base.map((position, index) => ({
      ...position,
      ...(tuned[index] || {}),
    }));
  };
  const updateCorkboardPosition = (badgeCount, index, updates) => {
    const base = getCorkboardPositions(badgeCount);
    const nextList = base.map((position, positionIndex) =>
      positionIndex === index ? { ...position, ...updates } : position,
    );
    setCorkboardTuning((current) => ({ ...current, [badgeCount]: nextList }));
  };
  const getCorkboardFrameTuning = (badgeCount) => ({
    ...(defaultCorkboardFrameTuning[badgeCount] || defaultCorkboardFrameTuning.default),
    ...(corkboardFrameTuning[badgeCount] || {}),
  });
  const updateCorkboardFrameTuning = (badgeCount, updates) => {
    const nextFrame = { ...getCorkboardFrameTuning(badgeCount), ...updates };
    setCorkboardFrameTuning((current) => ({ ...current, [badgeCount]: nextFrame }));
  };
  const resetCorkboardTuning = (badgeCount) => {
    setCorkboardTuning((current) => {
      const next = { ...current };
      delete next[badgeCount];
      return next;
    });
    setCorkboardFrameTuning((current) => {
      const next = { ...current };
      delete next[badgeCount];
      return next;
    });
    setTunerMessage(`Reset ${badgeCount} badge board`);
  };
  const lockCorkboardTuning = (badgeCount) => {
    const nextList = getCorkboardPositions(badgeCount);
    setCorkboardTuning((current) => ({ ...current, [badgeCount]: nextList }));
    setCorkboardFrameTuning((current) => ({ ...current, [badgeCount]: getCorkboardFrameTuning(badgeCount) }));
    setTunerMessage(`Locked ${badgeCount} badge board`);
  };
  const copyCorkboardTuning = async (badgeCount) => {
    const text = JSON.stringify({
      [badgeCount]: {
        badges: getCorkboardPositions(badgeCount),
        board: getCorkboardFrameTuning(badgeCount),
      },
    }, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setTunerMessage(`Copied ${badgeCount} badge values`);
    } catch {
      setTunerMessage(text);
    }
  };
  const copyAllCorkboardTuning = async () => {
    const allTuning = Array.from({ length: 7 }, (_, index) => index + 1).reduce((values, badgeCount) => {
      values[badgeCount] = {
        badges: getCorkboardPositions(badgeCount),
        board: getCorkboardFrameTuning(badgeCount),
      };
      return values;
    }, {});
    const text = JSON.stringify(allTuning, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setTunerMessage("Copied all corkboards");
    } catch {
      setTunerMessage(text);
    }
  };
  const categoryPreviewNames = {
    "High Energy + Pleasant": "Enthusiastic",
    "Low Energy + Pleasant": "Calm",
    "High Energy + Unpleasant": "Frustrated",
    "Low Energy + Unpleasant": "Sad",
  };
  const categoryPreviewMood = (category) =>
    category.emotions?.find((emotion) => emotion.name === categoryPreviewNames[category.name]) ||
    category.emotions?.[0];
  const monthLabel = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const today = new Date();
  const allDays = monthDays(month);
  const isCurrentMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const days = elapsedOnly && isCurrentMonth ? allDays.filter((day) => day <= today) : allDays;
  const dayKeys = new Set(days.map(toKey));
  const includeHiddenHistory = !elapsedOnly;
  const formatWeekStart = (date) =>
    date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const monthHabits = habits.filter((habit) =>
    (!habit.hidden || includeHiddenHistory) && (
      days.some((day) => isActiveOn(habit, day)) ||
      Object.keys(habit.completed || {}).some((key) => dayKeys.has(key) && habit.completed[key])
    ),
  );

  const categoryMoodCounts = moodCategories.map((category) => ({
    name: category.name,
    count: moods.filter((mood) => dayKeys.has(String(mood.date || "").slice(0, 10)) && mood.category === category.name).length,
    background: category.background || category.color || "#c6cdbb",
    previewMood: categoryPreviewMood(category),
  }));
  const totalMoodCount = categoryMoodCounts.reduce((sum, category) => sum + category.count, 0);
  const activityCounts = activities.filter((activity) => !activity.hidden || includeHiddenHistory).reduce((counts, activity) => {
    const count = days.filter((day) => activity.completed?.[toKey(day)]).length;
    if (count) counts[activity.name] = { count, activity };
    return counts;
  }, {});
  const activityEntries = Object.values(activityCounts).sort((a, b) => b.count - a.count || a.activity.name.localeCompare(b.activity.name));
  const maxActivityCount = activityEntries.reduce((max, entry) => Math.max(max, entry.count), 0);

  const weekRanges = [];
  const lastMonthDay = allDays[allDays.length - 1];
  for (let cursor = startOfWeek(allDays[0]); cursor <= lastMonthDay; cursor = addDays(cursor, 7)) {
    const weekDays = Array.from({ length: 7 }, (_, index) => addDays(cursor, index));
    const weekEnd = weekDays[weekDays.length - 1];
    const weekBelongsToMonth = weekEnd.getMonth() === month.getMonth() && weekEnd.getFullYear() === month.getFullYear();
    const weekHasStarted = !elapsedOnly || !isCurrentMonth || weekDays.some((day) => day <= today);
    if (weekBelongsToMonth && weekHasStarted) weekRanges.push({ start: cursor, end: weekEnd, days: weekDays });
  }

  const habitStats = monthHabits.map((habit) => {
    const activeDays = days.filter((day) => isActiveOn(habit, day));
    const completed = activeDays.filter((day) => habit.completed?.[toKey(day)]).length;
    const total = activeDays.length || days.length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    const currentSettings = habitSettingsForDate(habit, days[days.length - 1] || today);
    const weeklyGoal = Math.min(7, Math.max(1, Number(currentSettings.timesPerWeek || habit.timesPerWeek || 1)));
    const isDaily = weeklyGoal >= 7;
    const weekStats = weekRanges
      .map((weekRange, index) => {
        const weekDays = weekRange.days;
        const activeWeekDays = weekDays.filter((day) => isActiveOn(habit, day));
        if (!activeWeekDays.length) return null;
        const weekSettings = habitSettingsForDate(habit, activeWeekDays[activeWeekDays.length - 1]);
        const target = Math.min(Math.min(7, Math.max(1, Number(weekSettings.timesPerWeek || weeklyGoal))), activeWeekDays.length);
        const elapsedWeekDays = elapsedOnly && isCurrentMonth ? activeWeekDays.filter((day) => day <= today) : activeWeekDays;
        const inProgress = elapsedOnly && isCurrentMonth && activeWeekDays.some((day) => day > today);
        const done = elapsedWeekDays.filter((day) => habit.completed?.[toKey(day)]).length;
        const expected = inProgress
          ? Math.min(target, Math.ceil((target * elapsedWeekDays.length) / activeWeekDays.length))
          : target;
        return {
          index: index + 1,
          done,
          target,
          expected,
          inProgress,
          complete: done >= target,
        };
      })
      .filter(Boolean);
    return { habit, completed, total, percent, weeklyGoal, weekStats, isDaily };
  });
  const earnedBadges = habitStats.filter(({ weekStats }) => weekStats.length > 0 && weekStats.every((week) => week.complete));

  const renderActivityStats = () => {
    if (!activityEntries.length) return <p className="summary-muted">No activities logged this month yet.</p>;
    return (
      <ul className="visual-activity-list visual-activity-count-list">
        {activityEntries.map(({ activity, count }) => (
          <li
            key={activity.id}
            className="visual-activity-row"
            style={{ "--activity-fill": activity.iconColor || "var(--progressFill-bg, var(--gridDateBox-bg, #7daf83))" }}
          >
            <span className="summary-habit-title">
              {renderHabitIcon(activity.icon || defaultIcon, activity.iconColor)}
              <b>{activity.name}</b>
            </span>
            <span className="activity-bar" aria-hidden="true">
              <i style={{ width: `${maxActivityCount ? Math.max(8, Math.round((count / maxActivityCount) * 100)) : 0}%` }} />
            </span>
            <strong>{count} {count === 1 ? "day" : "days"}</strong>
          </li>
        ))}
      </ul>
    );
  };

  const renderEarnedBadges = () => {
    const badgeCount = Math.min(7, earnedBadges.length);
    const visibleBadges = earnedBadges.slice(0, badgeCount);
    const positions = getCorkboardPositions(badgeCount);
    const activePosition = positions[activeBadgeIndex] || positions[0];
    const frameTuning = getCorkboardFrameTuning(badgeCount);
    return (
      <div
        className={`monthly-corkboard-awards corkboard-count-${badgeCount} ${showCorkboardTuner ? "tuner-open" : ""}`}
        aria-label="Earned monthly habit badges"
        style={{
          "--corkboard-gap-bg": corkboardGapColor,
          "--corkboard-blue-crop": `${frameTuning.blueCrop || 67}%`,
          "--corkboard-frame-ratio": (frameTuning.frameHeight || 100) / 100,
        }}
      >
        <div
          className="monthly-corkboard-canvas"
          ref={corkboardFrameRef}
          style={{
            "--corkboard-image-scale": frameTuning.scale,
            "--corkboard-pan-x": `${frameTuning.x}%`,
            "--corkboard-pan-y": `${frameTuning.y}%`,
          }}
        >
          <img alt="" aria-hidden="true" src={summaryAssetUrl(`public/assets/corkboards/${corkboardFileForCount(badgeCount)}`)} />
          {badgeCount > 0 && isLocalPreview && (
            <button
              aria-label="Open corkboard icon tuning"
              className="corkboard-secret-hotspot"
              onClick={() => {
                setActiveBadgeIndex(0);
                setShowCorkboardTuner((isOpen) => !isOpen);
                setTunerMessage(showCorkboardTuner ? "Tuner hidden" : "Tuner opened");
              }}
              style={{
                "--alien-x": `${(corkboardAlienHotspots[badgeCount] || corkboardAlienHotspots[7]).x}%`,
                "--alien-y": `${(corkboardAlienHotspots[badgeCount] || corkboardAlienHotspots[7]).y}%`,
                "--alien-size": `${(corkboardAlienHotspots[badgeCount] || corkboardAlienHotspots[7]).size}%`,
              }}
              title="Secret corkboard tuner"
              type="button"
            />
          )}
          {visibleBadges.map(({ habit }, index) => {
            const position = positions[index];
            return (
              <span
                className={`monthly-corkboard-icon ${isLocalPreview && showCorkboardTuner ? "tunable" : ""} ${showCorkboardTuner && activeBadgeIndex === index ? "active" : ""}`}
                key={`${habit.id}-badge`}
                onPointerDown={(event) => {
                  if (!isLocalPreview || !showCorkboardTuner) return;
                  event.preventDefault();
                  setActiveBadgeIndex(index);
                  dragStateRef.current = {
                    mode: "move",
                    count: badgeCount,
                    index,
                    basePositions: positions,
                  };
                }}
                style={{
                  "--badge-x": `${position.x}%`,
                  "--badge-y": `${position.y}%`,
                  "--badge-scale": `${position.scale || (position.size === "large" ? 11.4 : 10.4)}%`,
                  "--badge-rotate": `${position.rotate || 0}deg`,
                }}
                title={`${habit.name} earned a monthly badge`}
              >
                {renderHabitIcon(habit.icon || defaultIcon, habit.iconColor, "monthly-badge-habit-icon")}
                {isLocalPreview && showCorkboardTuner && (
                  <button
                    aria-label={`Resize ${habit.name} badge icon`}
                    className="corkboard-resize-handle"
                    onPointerDown={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setActiveBadgeIndex(index);
                      dragStateRef.current = {
                        mode: "resize",
                        count: badgeCount,
                        index,
                        basePositions: positions,
                        startScale: Number(position.scale || (position.size === "large" ? 11.4 : 10.4)),
                        startX: event.clientX,
                        startY: event.clientY,
                      };
                    }}
                    type="button"
                  />
                )}
              </span>
            );
          })}
        </div>
        {isLocalPreview && (
          <button
            aria-label="Open corkboard tuning controls"
            className="corkboard-tune-button"
            onClick={() => {
              setActiveBadgeIndex(0);
              setShowCorkboardTuner((isOpen) => !isOpen);
              setTunerMessage(showCorkboardTuner ? "Tuner hidden" : "Tuner opened");
            }}
            title="Open corkboard tuner"
            type="button"
          >
            Tune
          </button>
        )}
      </div>
    );
  };

  const renderCorkboardTuner = () => {
    const badgeCount = Math.min(7, earnedBadges.length);
    if (!isLocalPreview || !showCorkboardTuner) return null;
    const hasBadges = badgeCount > 0;
    const positions = getCorkboardPositions(badgeCount);
    const activePosition = positions[activeBadgeIndex] || positions[0];
    const frameTuning = getCorkboardFrameTuning(badgeCount);
    return (
      <div className="corkboard-tuner-panel">
        <strong>{badgeCount} badge tuner</strong>
        {hasBadges && <span>Badge {activeBadgeIndex + 1}</span>}
        {hasBadges && (
          <label>
            Size
            <input
              max="18"
              min="5"
              onChange={(event) => updateCorkboardPosition(badgeCount, activeBadgeIndex, { scale: Number(event.target.value) })}
              step="0.2"
              type="range"
              value={Number(activePosition?.scale || 10)}
            />
          </label>
        )}
        {hasBadges && (
          <label>
            Rotate
            <input
              max="35"
              min="-35"
              onChange={(event) => updateCorkboardPosition(badgeCount, activeBadgeIndex, { rotate: Number(event.target.value) })}
              step="1"
              type="range"
              value={Number(activePosition?.rotate || 0)}
            />
          </label>
        )}
        <label>
          Gap
          <select
            onChange={(event) => setCorkboardGapColor(event.target.value)}
            value={corkboardGapColor}
          >
            {corkboardGapColors.map((color) => (
              <option key={color.value} value={color.value}>{color.name}</option>
            ))}
          </select>
        </label>
        <span className="corkboard-tuner-divider">CB</span>
        <label>
          Size
          <input
            max="1.35"
            min="0.7"
            onChange={(event) => updateCorkboardFrameTuning(badgeCount, { scale: Number(event.target.value) })}
            step="0.01"
            type="range"
            value={Number(frameTuning.scale || 1)}
          />
        </label>
        <label>
          X
          <input
            max="24"
            min="-24"
            onChange={(event) => updateCorkboardFrameTuning(badgeCount, { x: Number(event.target.value) })}
            step="0.5"
            type="range"
            value={Number(frameTuning.x || 0)}
          />
        </label>
        <label>
          Y
          <input
            max="24"
            min="-24"
            onChange={(event) => updateCorkboardFrameTuning(badgeCount, { y: Number(event.target.value) })}
            step="0.5"
            type="range"
            value={Number(frameTuning.y || 0)}
          />
        </label>
        <label>
          Blue crop
          <input
            max="100"
            min="45"
            onChange={(event) => updateCorkboardFrameTuning(badgeCount, { blueCrop: Number(event.target.value) })}
            step="1"
            type="range"
            value={Number(frameTuning.blueCrop || 67)}
          />
        </label>
        <label className="corkboard-frame-height-control">
          Frame H
          <input
            max="220"
            min="35"
            onChange={(event) => updateCorkboardFrameTuning(badgeCount, { frameHeight: Number(event.target.value) })}
            step="0.01"
            type="range"
            value={Number(frameTuning.frameHeight || 100)}
          />
        </label>
        <button onClick={() => lockCorkboardTuning(badgeCount)} type="button">Lock {badgeCount}</button>
        <button onClick={() => resetCorkboardTuning(badgeCount)} type="button">Reset</button>
        <button onClick={() => copyCorkboardTuning(badgeCount)} type="button">Copy</button>
        <button onClick={copyAllCorkboardTuning} type="button">Copy All</button>
        <button onClick={() => setShowCorkboardTuner(false)} type="button">Hide</button>
        {tunerMessage && <em>{tunerMessage}</em>}
      </div>
    );
  };

  const renderMoodLegend = () => (
    <div className="mood-pie-legend" aria-label="Mood category key">
      {categoryMoodCounts.map((category) => (
        <div key={category.name} title={category.name}>
          <i style={{ "--mood-cell-bg": category.background }} />
          <span
            aria-hidden="true"
            className="mood-svg-icon mood-mask-icon mood-key-icon"
            style={{
              "--mood-icon-color": "#000000",
              "--mood-cell-bg": category.background,
              "--mood-icon-src": `url("${category.previewMood?.src}")`,
            }}
          />
          <em className="sr-only">{category.name}</em>
        </div>
      ))}
    </div>
  );

  const renderMoodPie = () => {
    const badgeCount = Math.min(7, earnedBadges.length);
    if (!totalMoodCount) {
      return (
        <div className={`mood-pie-wrap corkboard-count-${badgeCount}`}>
        <div className="mood-chart-stack">
          <div className="mood-pie-box mood-pie-empty">
            <div className="mood-pie-title">Moods</div>
            <p className="summary-muted">No mood data for this month yet.</p>
          </div>
          {renderMoodLegend()}
          {renderCorkboardTuner()}
        </div>
        {renderEarnedBadges()}
      </div>
      );
    }
    const center = 70;
    const radius = 42;
    const polar = (angle, distance = radius) => {
      const radians = ((angle - 90) * Math.PI) / 180;
      return {
        x: center + distance * Math.cos(radians),
        y: center + distance * Math.sin(radians),
      };
    };
    const slicePath = (startAngle, endAngle) => {
      const start = polar(startAngle);
      const end = polar(endAngle);
      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
      return `M ${center} ${center} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
    };
    let cursor = 0;
    const slices = categoryMoodCounts
      .filter((category) => category.count > 0)
      .map((category) => {
        const percent = category.count / totalMoodCount;
        const startAngle = cursor;
        const endAngle = cursor + percent * 360;
        cursor = endAngle;
        const midAngle = startAngle + (endAngle - startAngle) / 2;
        const lineStart = polar(midAngle, radius + 1);
        const lineEnd = polar(midAngle, radius + 11);
        const labelPosition = polar(midAngle, radius + 22);
        return {
          ...category,
          percent,
          startAngle,
          endAngle,
          lineStart,
          lineEnd,
          labelPosition,
        };
      });
    return (
      <div className={`mood-pie-wrap corkboard-count-${badgeCount}`}>
        <div className="mood-chart-stack">
          <div className="mood-pie-box">
            <div className="mood-pie-title">Moods</div>
            <svg className="mood-category-pie" viewBox="0 0 140 140" role="img" aria-label="Mood category pie chart">
              <circle className="mood-pie-border" cx={center} cy={center} r={radius} />
              {slices.map((slice) => (
                slice.percent >= 0.999 ? (
                  <circle
                    className="mood-pie-slice"
                    cx={center}
                    cy={center}
                    fill={slice.background}
                    key={slice.name}
                    r={radius}
                  />
                ) : (
                  <path
                    className="mood-pie-slice"
                    d={slicePath(slice.startAngle, slice.endAngle)}
                    fill={slice.background}
                    key={slice.name}
                  />
                )
              ))}
              {slices.map((slice) => (
                <line
                  className="mood-pie-leader"
                  key={`${slice.name}-leader`}
                  x1={slice.lineStart.x}
                  y1={slice.lineStart.y}
                  x2={slice.lineEnd.x}
                  y2={slice.lineEnd.y}
                />
              ))}
              {slices.map((slice) => (
                <text
                  className="mood-pie-label"
                  dominantBaseline="central"
                  key={`${slice.name}-label`}
                  textAnchor={slice.labelPosition.x >= center ? "start" : "end"}
                  x={slice.labelPosition.x}
                  y={slice.labelPosition.y}
                >
                  {Math.round(slice.percent * 100)}%
                </text>
              ))}
              <circle className="mood-pie-outline" cx={center} cy={center} r={radius} />
            </svg>
          </div>
          {renderMoodLegend()}
          {renderCorkboardTuner()}
        </div>
        {renderEarnedBadges()}
      </div>
    );
  };

  const renderMoodStats = () => (
    <div className="mood-stats-layout">
      <div className="mood-chart-panel">
        {renderMoodPie()}
      </div>
    </div>
  );
  const renderHabitStats = () => {
    if (!habitStats.length) return <p className="summary-muted">No habits active this month yet.</p>;
    const habitWeekWidth = (weekRanges.length * 34) + (Math.max(0, weekRanges.length - 1) * 5);
    return (
      <div
        className="visual-habit-list"
        style={{
          "--habit-week-count": weekRanges.length,
          "--habit-week-width": `${habitWeekWidth}px`,
        }}
      >
        <div className="habit-week-header" style={{ "--habit-week-count": weekRanges.length }} aria-hidden="true">
          {weekRanges.map((weekRange, index) => (
            <b key={`week-header-${index + 1}`}>{formatWeekStart(weekRange.start)}</b>
          ))}
        </div>
        {habitStats.map(({ habit, weeklyGoal, weekStats, isDaily }) => (
          <div className="visual-habit-row" key={habit.id}>
            <span className="summary-habit-title">
              {renderHabitIcon(habit.icon || defaultIcon, habit.iconColor)}
              <b>{habit.name}</b>
            </span>
            <span className="habit-goal-pill" title={`${habit.name} goal`}>
              <span>
                <strong>{isDaily ? "Daily" : `${weeklyGoal}x/week`}</strong>
              </span>
            </span>
            <div
              className="habit-week-markers"
              style={{ "--habit-week-count": weekRanges.length }}
              aria-label={`${habit.name} weekly results`}
            >
              {weekRanges.map((_, index) => {
                const week = weekStats.find((item) => item.index === index + 1);
                return (
                  <span className={`habit-week-marker ${week?.complete ? "complete" : ""}`}
                    key={`${habit.id}-week-${index + 1}`}
                    title={`Week ${index + 1}${week ? `: ${week.done}/${week.target}` : ""}`}
                  >
                    <i>{week?.complete ? "✓" : "○"}</i>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <article className="monthly-summary-card">
      <header className="monthly-summary-header">
        <span>Monthly Summary</span>
        <strong>{monthLabel}</strong>
      </header>

      <div className="monthly-summary-body">
        <section className="summary-block visual-summary-block mood-visual-section">
          {renderMoodStats()}
        </section>

        <div className="monthly-summary-right">
          <section
            className="summary-block visual-summary-block habit-summary-section"
            style={{
              "--habit-week-count": weekRanges.length,
              "--habit-week-width": `${(weekRanges.length * 34) + (Math.max(0, weekRanges.length - 1) * 5)}px`,
            }}
          >
            <h3>
              <span>Habits</span>
              <span className="habit-section-labels" aria-hidden="true">
                <b className="goal-heading">
                  {renderHabitIcon("target", "#000000", "goal-header-icon")}
                  <span>Goal</span>
                </b>
                <b>Weeks</b>
              </span>
            </h3>
            {renderHabitStats()}
          </section>

          <section className="summary-block visual-summary-block activity-summary-section">
            <h3>Activities</h3>
            {renderActivityStats()}
          </section>
        </div>
      </div>
    </article>
  );
}

window.HabitTrackerComponents = {
  ...(window.HabitTrackerComponents || {}),
  PreviousMonthsSummary,
};
