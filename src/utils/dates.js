window.HabitTrackerDates = {
  DAY_MS: 24 * 60 * 60 * 1000,
  pad(value) {
    return String(value).padStart(2, "0");
  },
  toKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  },
  toMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  },
  fromKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  },
  startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  },
  addDays(date, amount) {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  },
  startOfWeek(date) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const offset = (next.getDay() + 6) % 7;
    next.setDate(next.getDate() - offset);
    return next;
  },
  monthDays(date) {
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    return Array.from({ length: end.getDate() }, (_, index) => new Date(date.getFullYear(), date.getMonth(), index + 1));
  },
  rangeDays(start, end) {
    const days = [];
    for (let cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate()); cursor <= end; cursor = this.addDays(cursor, 1)) {
      days.push(cursor);
    }
    return days;
  },
};
