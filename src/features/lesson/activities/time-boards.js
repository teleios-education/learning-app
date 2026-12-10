import { analogueClock } from './boards.js';

export const sundayWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const digitalTime = (hour, minute) => `${hour}:${String(minute).padStart(2, '0')}`;
export const timeOnClock = (hour, minute) => analogueClock(hour + minute / 60, minute / 5 || 12);
export const minuteLabel = minutes => digitalTime(Math.floor(minutes / 60) % 12 || 12, minutes % 60);
