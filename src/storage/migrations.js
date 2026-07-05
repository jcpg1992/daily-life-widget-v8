window.HabitTrackerMigrations = {
  DATA_VERSION: 1,
  normalizeStoredEnvelope(rawValue) {
    return window.HabitTrackerModels.normalizeDataEnvelope(rawValue);
  },
};
