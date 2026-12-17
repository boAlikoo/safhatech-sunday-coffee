import { restaurantConfig } from '../config/restaurant.js';

const WEEKDAY_TO_INDEX = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Extracts day-of-week index (0-6) and minutes since midnight (0-1439)
 * in the restaurant's configured timezone (e.g., Asia/Beirut).
 */
export function getZonedDateParts(date = new Date(), timeZone = restaurantConfig.timezone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const partMap = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  const dayIndex = WEEKDAY_TO_INDEX[partMap.weekday] ?? 0;
  const rawHour = Number(partMap.hour);
  // Some engines emit "24" for 00:xx with h23; normalize 24 -> 0
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(partMap.minute);

  return {
    dayIndex,
    hour,
    minute,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

function getRuleMinutes(rule) {
  if (!rule) return null;
  return {
    open: rule.openHour * 60 + (rule.openMinute ?? 0),
    close: rule.closeHour * 60 + (rule.closeMinute ?? 0),
  };
}

/**
 * Determines whether the restaurant is currently open in its configured timezone.
 * Correctly handles midnight closing times (closeHour: 24 -> 1440 minutes).
 */
export function isRestaurantOpen(
  date = new Date(),
  openingHours = restaurantConfig.openingHours,
  timeZone = restaurantConfig.timezone
) {
  const { dayIndex, minutesSinceMidnight } = getZonedDateParts(date, timeZone);
  const rules = openingHours?.rulesByDay;
  const today = getRuleMinutes(rules?.[dayIndex]);
  const yesterday = getRuleMinutes(rules?.[(dayIndex + 6) % 7]);

  const openToday = today && minutesSinceMidnight >= today.open &&
    (today.close < today.open || minutesSinceMidnight < today.close);
  const stillOpenFromYesterday = yesterday && yesterday.close < yesterday.open &&
    minutesSinceMidnight < yesterday.close;

  return Boolean(openToday || stillOpenFromYesterday);
}

/**
 * Groups consecutive days with identical hours, starting on Monday.
 * Both the displayed hours and the open indicator read rulesByDay.
 */
export function getOpeningHoursRows(openingHours, language, closedLabel) {
  const locale = language === 'ar' ? 'ar-LB-u-nu-arab' : 'en-US';
  const dayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const timeFormatter = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
  const groups = [];

  for (let day = 1; day <= 7; day++) {
    const rule = getRuleMinutes(openingHours.rulesByDay[day % 7]);
    const previous = groups.at(-1);
    if (previous && previous.rule?.open === rule?.open && previous.rule?.close === rule?.close) {
      previous.end = day;
    } else {
      groups.push({ start: day, end: day, rule });
    }
  }

  // January 1, 2024 is a Monday. UTC keeps labels independent of the visitor.
  const formatDay = (day) => dayFormatter.format(new Date(Date.UTC(2024, 0, day)));
  const formatTime = (minutes) => timeFormatter.format(new Date(minutes * 60_000));

  return groups.map(({ start, end, rule }) => ({
    id: start,
    daysLabel: start === end ? formatDay(start) : `${formatDay(start)} – ${formatDay(end)}`,
    hoursLabel: rule
      ? `${formatTime(rule.open)} – ${formatTime(rule.close)}`
      : closedLabel,
  }));
}

/**
 * Formats the current time in the restaurant's timezone for display.
 */
export function formatRestaurantLocalTime(
  date = new Date(),
  language = 'en',
  timeZone = restaurantConfig.timezone
) {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-LB' : 'en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
