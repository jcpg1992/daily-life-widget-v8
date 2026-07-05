(() => {
  const DATA_VERSION = 1;
  const collectionKeys = ["habits", "moods", "activities", "photos", "monthlyCapsules"];

  function emptyCollections() {
    return {
      habits: [],
      moods: [],
      activities: [],
      photos: [],
      monthlyCapsules: [],
    };
  }

  function normalizeCollection(value) {
    return Array.isArray(value) ? value : [];
  }

  function normalizeDataEnvelope(rawValue = {}) {
    if (Array.isArray(rawValue)) {
      return {
        dataVersion: DATA_VERSION,
        ...emptyCollections(),
        habits: rawValue,
      };
    }

    const source = rawValue && typeof rawValue === "object" ? rawValue : {};
    const legacyItems = source.items && typeof source.items === "object" ? source.items : {};
    return {
      dataVersion: Number(source.dataVersion || DATA_VERSION),
      habits: normalizeCollection(source.habits || legacyItems.habits),
      moods: normalizeCollection(source.moods || legacyItems.moods),
      activities: normalizeCollection(source.activities || legacyItems.activities),
      photos: normalizeCollection(source.photos || legacyItems.photos),
      monthlyCapsules: normalizeCollection(source.monthlyCapsules || legacyItems.monthlyCapsules),
    };
  }

  function createDataEnvelope(collections = {}) {
    const normalized = normalizeDataEnvelope(collections);
    return {
      dataVersion: DATA_VERSION,
      habits: normalized.habits,
      moods: normalized.moods,
      activities: normalized.activities,
      photos: normalized.photos,
      monthlyCapsules: normalized.monthlyCapsules,
    };
  }

  function normalizeHabit(habit = {}, deps) {
    const {
      defaultIcon,
      defaultIconColor,
      iconSet,
      maxHabits,
      textColorValues,
      toKey,
      weekdayOptions,
    } = deps;
    const { duration, durationWeeks, ...habitFields } = habit;
    return {
      ...habitFields,
      id: habit.id || crypto.randomUUID(),
      name: habit.name || "New habit",
      icon: iconSet.has(habit.icon) ? habit.icon : defaultIcon,
      iconColor: textColorValues.includes(String(habit.iconColor || "").toLowerCase()) ? habit.iconColor : defaultIconColor,
      timesPerWeek: Math.min(7, Math.max(1, Number(habit.timesPerWeek || (habit.frequency === "daily" ? 7 : 3)))),
      startDate: habit.startDate || toKey(new Date()),
      useSpecificDays: Boolean(habit.useSpecificDays),
      specificDays: Array.isArray(habit.specificDays)
        ? habit.specificDays.map(Number).filter((day) => weekdayOptions.some((option) => option.value === day))
        : [],
      settingsHistory: Array.isArray(habit.settingsHistory) ? habit.settingsHistory : [],
      completed: habit.completed || {},
      hidden: Boolean(habit.hidden),
    };
  }

  function normalizeHabits(habits, deps) {
    return normalizeCollection(habits).map((habit) => normalizeHabit(habit, deps)).slice(0, deps.maxHabits);
  }

  function normalizeActivity(activity = {}, deps) {
    const { defaultIcon, defaultIconColor, iconSet, textColorValues } = deps;
    return {
      ...activity,
      id: activity.id || crypto.randomUUID(),
      name: activity.name || "New activity",
      icon: iconSet.has(activity.icon) ? activity.icon : defaultIcon,
      iconColor: textColorValues.includes(String(activity.iconColor || "").toLowerCase()) ? activity.iconColor : defaultIconColor,
      completed: activity.completed || {},
      hidden: Boolean(activity.hidden),
    };
  }

  function normalizeActivities(activities, deps) {
    return normalizeCollection(activities).map((activity) => normalizeActivity(activity, deps));
  }

  function normalizeMoodEntry(entry = {}) {
    return {
      date: entry.date || entry.day || entry.key || "",
      slot: Number(entry.slot || 1) === 2 ? 2 : 1,
      category: entry.category || "",
      emotion: entry.emotion || entry.mood || entry.label || "",
    };
  }

  function normalizeMoods(moods) {
    return normalizeCollection(moods).map(normalizeMoodEntry).filter((entry) => entry.date && entry.emotion);
  }

  function getStoredHabits({ storageKey, deps }) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const stored = JSON.parse(raw);
      const envelope = normalizeDataEnvelope(stored);
      return normalizeHabits(envelope.habits, deps);
    } catch {
      return [];
    }
  }

  window.HabitTrackerModels = {
    DATA_VERSION,
    collectionKeys,
    emptyCollections,
    createDataEnvelope,
    normalizeDataEnvelope,
    normalizeHabit,
    normalizeHabits,
    normalizeActivity,
    normalizeActivities,
    normalizeMoodEntry,
    normalizeMoods,
    getStoredHabits,
  };
})();
