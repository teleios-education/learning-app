import { digitalTime, sundayWeek } from '../../features/lesson/activities/time-boards.js';

const ask = (prompt,answer,hint,options) => ({ prompt,answer,hint,options });
const clock = (hour,minute,options,followUp) => ({
  ...ask('Which digital time matches these hands?', digitalTime(hour,minute),
    'Count five minutes at each number from 12 to the long hand. Read the hour the short hand has just passed.',options),
  timePicture:{ hour,minute },followUp,
});
const shortHand = (time,answer,options) => ask(`Where would you draw the short hand to show ${time}?`,answer,
  'The short hand moves steadily towards the next hour as the minutes pass.',options);
const clockWords = (words,answer,options) => ask(`Which digital time means ${words}?`,answer,
  'Quarter past means 15 minutes after the hour. Quarter to means 45 minutes after the previous hour.',options);
const clockMark = (time,n) => ask(`Where would you draw the long hand to show ${time}?`,n,
  'Start at 12 and count five minutes at each number.',[n % 12+1,n,(n+10)%12+1]);
const duration = (name,a,b,n) => ask(`The ${name} trip starts at ${a} and finishes at ${b}. How many minutes does it take?`,n,
  'Count from the start to the finish, including any minutes after the hour.');
const day = (i,direction) => {
  const answer = (i+7+direction)%7;
  return ask(`On a Sunday-first calendar, which day comes just ${direction > 0 ? 'after' : 'before'} ${sundayWeek[i]}?`,
    sundayWeek[answer],'Move one space from the named day. Saturday and Sunday sit on either side of the week boundary.',
    [sundayWeek[i],sundayWeek[(i+7-direction)%7],sundayWeek[answer]]);
};
const corners = (shape,angle,name,n) => ({
  ...ask('How many square corners does this shape have?',n,'Imagine placing a square corner against each corner of the outline.'),
  shapeFigure:{ shape,angle },
  followUp:ask('What is the name of the flat shape?',name,'Look at the number and lengths of the sides.',[name,name === 'Triangle' ? 'Pentagon' : 'Triangle','Circle']),
});
const mirror = (left,candidates,answer,followUp) => ({
  ...ask('Which picture is symmetric across the vertical line?',answer,
    'Check for a shaded square the same distance from the line on the other side.',['A','B','C']),
  shapeFigure:{ mirror:candidates.map((right,i) => ({ left,right,label:'ABC'[i] })) },followUp,
});
const missingMirror = (left,right,answer) => ({
  ...ask('Find the row with a missing shaded square. Which space in that row needs shading?',answer,
    'Use the same row. Count the right-side spaces starting at the line.',['First space from the line','Second space from the line','Third space from the line']),
  shapeFigure:{ mirror:[{ left,right,label:'Finish the picture' }] },
});
const box = (shape,question,answer,followUp) => ({
  ...ask(question,answer,'Flat faces meet at edges. Vertices are corners.'),shapeFigure:{ shape },followUp,
});
const face = (shape,prompt,name,options) => ({
  ...ask(prompt,name,'Imagine tracing one face of the solid on paper.',options),shapeFigure:{ shape },
});

export const timeShapesReview = {
  id:'G2-Q07',units:['M13','M14'],title:'Review clocks, weeks and shapes',
  slots:[
    [clock(4,30,['4:00','4:30','5:30'],shortHand('4:30','Halfway from 4 to 5',['Right on 4','Halfway from 4 to 5','Right on 5'])),
      clock(8,0,['8:30','8:00','9:00'],shortHand('8:00','Right on 8',['Halfway from 7 to 8','Right on 8','Halfway from 8 to 9'])),
      clock(7,30,['7:00','6:30','7:30'],shortHand('7:30','Halfway from 7 to 8',['Right on 7','Right on 8','Halfway from 7 to 8']))],
    [clockWords('quarter to nine','8:45',['9:45','8:45','9:15']), clockWords('quarter past seven','7:15',['7:45','8:15','7:15']),
      clockWords('quarter to five','4:45',['4:45','5:45','5:15'])],
    [clock(11,55,['11:25','11:55','12:55'],clockMark('11:55',11)), clock(3,20,['3:40','3:20','4:20'],clockMark('3:20',4)),
      clock(9,5,['9:50','9:05','9:55'],clockMark('9:05',1)), clock(6,35,['6:35','6:30','7:35'],clockMark('6:35',7))],
    [ask('How many minutes are in one hour?',60,'Each of the 12 marks adds five minutes.'),
      ask('How many hours are in one whole day?',24,'Put two 12-hour stretches together.'),
      ask('An hour-long show is how many minutes long?',60,'The long hand takes 60 minutes to go all the way around.')],
    [duration('market','2:50','3:10',20), duration('library','9:10','9:35',25), duration('park','6:45','7:05',20)],
    [day(0,-1), day(6,1), day(4,-1), day(2,1)],
    [corners('rectangle',29,'Rectangle',4), corners('rightTriangle',20,'Triangle',1), corners('square',43,'Square',4)],
    [
      mirror(['100','010'],[['100','010'],['001','010'],['001','001']],'B',
        missingMirror(['001','110'],['100','010'],'Third space from the line')),
      mirror(['011','100'],[['110','001'],['011','100'],['110','010']],'A',
        missingMirror(['101','010'],['100','010'],'Third space from the line')),
      mirror(['110','001'],[['110','001'],['011','001'],['011','100']],'C',
        missingMirror(['011','100'],['100','001'],'Second space from the line')),
    ],
    [
      box('cuboid','How many flat faces does this box have?',6,ask('How many edges does it have?',12,'Count the edges at the back too.')),
      box('cube','How many vertices (corners) does this solid have?',8,ask('What shape are its faces?','Squares','The faces have equal sides.',['Squares','Circles','Triangles'])),
      box('cylinder','How many flat faces does this solid have?',2,ask('How many curved surfaces does it have?',1,'The side curves around the two flat ends.')),
      box('sphere','How many curved surfaces does this solid have?',1,ask('How many vertices (corners) does it have?',0,'Look for corners anywhere on the ball.')),
    ],
    [face('pyramid','What shape is one of the sloping faces?','Triangle',['Circle','Triangle','Rectangle']),
      face('cylinder','What shape would the flat end of this solid print?','Circle',['Square','Circle','Triangle']),
      face('prism','What shape is one of the two ends?','Triangle',['Triangle','Rectangle','Circle']),
      face('cube','What shape would a face of this solid print?','Square',['Circle','Triangle','Square'])],
  ],
};
