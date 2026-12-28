import { workshop, zoo } from './clock-stories.js';
import { meetClock, halfPast } from './clock-reading.js';
import { calendarTrail, durationLab } from './calendar-duration.js';
import { routines, sevenDays } from './routines.js';

export const m10 = [
  routines, sevenDays,
  calendarTrail, durationLab,
  meetClock, halfPast,
  workshop, zoo,
];
export const m10Outline=m10.map(entry=>({...entry,short:entry.title}));
