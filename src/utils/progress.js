window.HabitTrackerProgress = {
  percent(done, total) {
    return total <= 0 ? 0 : Math.min(100, Math.round((done / total) * 100));
  },
  hashCode(value) {
    return String(value)
      .split("")
      .reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 9973, 7);
  },
};
