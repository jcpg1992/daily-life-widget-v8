window.HabitTrackerStorage = {
  DATA_VERSION: window.HabitTrackerMigrations?.DATA_VERSION || 1,
  readJson(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  appEnvelope(collections = {}) {
    return window.HabitTrackerModels.createDataEnvelope(collections);
  },
  habitEnvelope(habits) {
    return this.appEnvelope({ habits });
  },
};
