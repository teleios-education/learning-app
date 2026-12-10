import { as, pick, together, written } from './practice.js';
import { arrange } from './measurement.js';
import { model } from './group-questions.js';
import { digitalTime, sundayWeek } from '../../features/lesson/activities/time-boards.js';

const time = (kind, data = {}) => as('time-studio', { kind, ...data });
const makeClock = (hour, minute, event, label = digitalTime(hour,minute)) => time('clock',{ hour,minute,label,event });
const readClock = (hour, minute) => ({
  ...written('Read the hands. Write the digital time with a colon, like 2:05.', '', digitalTime(hour,minute),
    'Count five minutes for each number from 12 to the long hand. Read the number the short hand has just passed.'),
  timePicture: { hour,minute }, also: hour < 10 ? [`0${digitalTime(hour,minute)}`] : [],
});
const sayClock = (hour, minute, words, others) => ({
  ...pick('Read the hands. Which words tell this time?', '', words, others,
    'The long hand counts minutes. When it shows a quarter to, name the hour the short hand is moving towards.'),
  timePicture: { hour,minute },
});
const timeWords = (prompt, answer, options, hint) => pick(prompt,'',answer,options,hint);
const trimTime = (hour,minute,words) => {
  const answer = digitalTime(hour,minute);
  return written(`Write ${words} as a digital time. Use a colon, like 3:15.`, '', answer,
    'For quarter past, use 15 minutes after the hour. For quarter to, use 45 minutes after the hour before.',
    { also: hour < 10 ? [`0${answer}`] : [] });
};
const trip = (name, start, end) => time('interval',{ name,start,end });
const orderTrips = (a,b,c, reverse = false) => arrange([['Library',a,'📚'],['Market',b,'🛒'],['Park',c,'🌳']],
  'minutes','trips', reverse ? 'longest to shortest' : 'shortest to longest', reverse);
const week = indices => time('week',{ cards:indices.map(i => sundayWeek[i]) });
const day = (today,direction) => time('neighbour',{ today,direction });
const dayReason = timeWords('Why do two turns of a 12-hour clock make one whole day?', '12 hours + 12 hours = 24 hours',
  ['12 hours + 12 hours = 24 hours','Two turns give 12 hours altogether','Two turns give 60 hours'], 'Count the hours in each of the two turns.');
const hours = () => time('day');
const hourFact = written('How many minutes are in 1 hour?', '', 60, 'Count five minutes at each of the 12 marks.');
const dayFact = written('How many hours are in 1 day?', '', 24, 'A full day has two sets of 12 hours.');

export const m13 = [
  {
    id:'G2-M13-L01', unitId:'M13', short:'Read and set o’clock and half past', title:'Set the Breakfast Clocks', type:'math-practice',
    art:['⏰','🍳','🥛'],
    intro:'Set clocks for breakfast and other parts of the morning. Read the same time with hands and with digits.',
    model:'At 7:00 the long hand points to 12 and the short hand points to 7. At 7:30 the long hand points to 6 and the short hand is halfway from 7 to 8. We say half past seven.',
    guided:[makeClock(7,0,'breakfast','seven o’clock'), makeClock(7,30,'washing up','half past seven'),
      makeClock(3,0,'snack time'), makeClock(3,30,'playtime'), sayClock(3,30,'Half past three',['Three o’clock','Half past three','Half past four'])],
    check:[readClock(6,0), readClock(9,30), makeClock(4,30,'afternoon snack','half past four'),
      timeWords('Read 11:00 aloud. Which words match?', 'Eleven o’clock',['Half past eleven','Eleven o’clock','Twelve o’clock'],'The two zeros mean no minutes past the hour.')],
    retry:[readClock(8,0), readClock(5,30), makeClock(10,30,'a morning visit','half past ten'),
      timeWords('Read 2:00 aloud. Which words match?', 'Two o’clock',['Two o’clock','Half past two','Three o’clock'],'The two zeros mean no minutes past the hour.')],
  },
  {
    id:'G2-M13-L02', unitId:'M13', short:'Set quarter past and quarter to', title:'Clock Quarter Turns', type:'math-practice',
    art:['🕒','🧩','📒'],
    intro:'Make quarter-turn times for your timetable. Watch how the short hand moves as the long hand travels round.',
    model:'At 2:15 the long hand points to 3, a quarter way around from 12. At 2:45 the long hand points to 9 and the short hand is nearly at 3. We say quarter to three.',
    guided:[makeClock(2,15,'the first game','quarter past two'), makeClock(2,45,'the next game','quarter to three'),
      makeClock(7,15,'getting ready','quarter past seven'), makeClock(9,45,'story time','quarter to ten')],
    check:[sayClock(5,15,'Quarter past five',['Quarter to five','Quarter past five','Quarter past six']),
      sayClock(8,45,'Quarter to nine',['Quarter to eight','Quarter past eight','Quarter to nine']), trimTime(8,45,'quarter to nine'),
      makeClock(6,15,'dinner','quarter past six'), makeClock(3,45,'a visit','quarter to four')],
    retry:[sayClock(4,15,'Quarter past four',['Quarter past four','Quarter to four','Quarter to five']),
      sayClock(7,45,'Quarter to eight',['Quarter past seven','Quarter to eight','Quarter to seven']), trimTime(7,45,'quarter to eight'),
      makeClock(10,15,'practice','quarter past ten'), makeClock(11,45,'lunch setup','quarter to twelve')],
  },
  {
    id:'G2-M13-L03', unitId:'M13', short:'Read and set five-minute clock times', title:'Bus Clock Route', type:'math-practice',
    art:['🚌','🕐','🎟️'],
    intro:'Get the bus out on time. Read the timetable and set the hands for each departure.',
    model:'Count in fives from 12 to place the long hand. At 4:35 it points to 7. The short hand has passed 4 and is getting closer to 5. You can also say 25 minutes to five.',
    guided:[model('clock',{size:7}), readClock(4,35), sayClock(4,35,'25 minutes to five',['25 minutes past four','25 minutes to five','35 minutes to five']),
      makeClock(6,10,'the first bus'), makeClock(7,25,'the market bus'), makeClock(8,50,'the park bus')],
    check:[readClock(9,5), readClock(2,40), makeClock(11,55,'the library bus'), makeClock(3,20,'the zoo bus')],
    retry:[readClock(10,10), readClock(5,50), makeClock(7,35,'the morning route'), makeClock(4,25,'the afternoon route')],
  },
  {
    id:'G2-M13-L04', unitId:'M13', short:'Connect minutes, hours and days', title:'A Day of Hours', type:'math-practice',
    art:['☀️','🌙','🕰️'],
    intro:'Build an hour using five-minute jumps. Then put two half-day strips together to make one full day.',
    model:'One full trip of the long hand around the clock is 60 minutes, or one hour. The short hand goes around a 12-hour clock twice in a whole day. That makes 24 hours.',
    guided:[model('clock',{size:12}), hours(), dayReason],
    check:[together(hourFact,dayFact), dayReason],
    retry:[timeWords('Sixty minutes is the same as which amount?', '1 hour',['1 day','1 hour','12 hours'],'One hour has 60 minutes.'),
      hours(), together(dayFact,hourFact)],
  },
  {
    id:'G2-M13-L05', unitId:'M13', short:'Find and compare trip times', title:'Which Trip Takes Longer?', type:'math-practice',
    art:['🚌','🛤️','📚'],
    intro:'Plan routes for a toy bus. Work out how long each trip lasts and put them in order.',
    model:'From 9:00 to 9:20 is 20 minutes. A 10-minute trip is shorter, and a 25-minute trip is longer. Keep counting across the hour if a trip goes past it.',
    guided:[trip('Library',540,560), trip('Market',490,500), trip('Park',505,530), orderTrips(20,10,25)],
    check:[trip('Cross-town bus',170,190), orderTrips(30,15,20),
      timeWords('Which different trip also takes 20 minutes?', '4:05 to 4:25',['4:05 to 4:25','2:00 to 2:15','7:50 to 8:00'],'Count from each start time to each end time.')],
    retry:[trip('Station bus',355,375), orderTrips(25,10,20,true),
      timeWords('Which trip takes 20 minutes?', '8:45 to 9:05',['8:45 to 8:50','8:45 to 9:15','8:45 to 9:05'],'Keep counting in five-minute jumps after passing the hour.')],
  },
  {
    id:'G2-M13-L06', unitId:'M13', short:'Arrange a Sunday-first week', title:'Week Strip', type:'math-practice',
    art:['📅','⭐','🏠'],
    intro:'Plan two weeks of family activities with a Sunday-first calendar.',
    model:'This calendar starts on Sunday and ends on Saturday. Go one space back to find the day before. Go one space forward to find the day after, even across a week.',
    guided:[week([3,5,0,2,6,1,4]), day(2,'after'), day(4,'before')],
    check:[week([5,2,4,0,3,6,1]), day(7,'before'), day(6,'after'), day(4,'before')],
    retry:[week([6,1,5,3,0,4,2]), day(7,'before'), day(6,'after'), day(10,'after')],
  },
];
