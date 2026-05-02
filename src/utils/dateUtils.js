export function getNearestPreviousDate(date, availableDates) {
  if (!date || !availableDates.length) {
    return null;
  }

  for (let index = availableDates.length - 1; index >= 0; index -= 1) {
    if (availableDates[index] <= date) {
      return availableDates[index];
    }
  }

  return null;
}

export function getDatesInRange(startDate, endDate, availableDates) {
  return availableDates.filter((date) => date >= startDate && date <= endDate);
}
