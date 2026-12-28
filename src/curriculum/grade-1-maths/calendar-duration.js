export const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const step = (title,text,scene) => ({title,text,scene});
const order = (start,options) => ({kind:'months',start,options});
const date = (year,month,number,event) => ({kind:'date',year,month,number,event});
const turn = (year,month) => ({kind:'turn',year,month});
export const calendarTrail = {
  id:'M10-L062', title:'Calendar Trail', short:'Calendar Trail',type:'calendar-trail',art:['🗓️','🐸','🎂'],
  intro:'Help Pip find a birthday.',model:'Each page shows one month. Each numbered square is one day.',
  teaching:[
    step('A year has 12 months','Say the months with Pip. January, February, March, April, May, June, July, August, September, October, November, December.',{list:true}),
    step('Read the page','The top says April 2026. Pip has circled 9. Look up to Thu. That is short for Thursday. The date is Thursday 9 April 2026.',{year:2026,month:3,number:9}),
    step('One week later','Move down one row from 9. You land on 16. That is seven days later. Both dates are Thursdays.',{year:2026,month:3,number:16,from:9}),
    step('Where is tomorrow?','This is 30 April. It is the last day on this page. What do you think comes next?',{year:2026,month:3,number:30}),
    step('A new month','Turn the page. Tomorrow is 1 May. We start counting at 1 again. The year is still 2026.',{year:2026,month:4,number:1}),
    step('The last day of the year','It is 31 December 2025. December is the last month. What will change tomorrow?',{year:2025,month:11,number:31}),
    step('A new year','After December comes January. The year changes too. Today is 1 January 2026.',{year:2026,month:0,number:1}),
  ],
  guided:[order(0,[2,0,3,1]),order(4,[5,6,4,7]),order(8,[11,9,8,10]),date(2026,4,8,'Pip’s birthday'),turn(2026,5),turn(2024,11)],
  check:[date(2027,5,8,'Picnic day'),order(10,[0,11,10]),turn(2027,8),turn(2026,11)],
  retry:[date(2028,2,10,'Family day'),order(11,[1,11,0]),turn(2028,2),turn(2028,11)],
};

const unit = (job,right) => ({kind:'unit',job,right});
const timer = (job,amount,unit) => ({kind:'timer',job,amount,unit});
const compare = (a,b,unit,question) => ({kind:'compare',a,b,unit,question});
const hours = (job,start,end) => ({kind:'hours',job,start,end});
const starts = (a,b,question) => ({kind:'start',a,b,question});
export const durationLab = {
  id:'M10-L063', title:'Which Takes Longer?', short:'Which Takes Longer?',type:'duration-lab',art:['⏱️','🧱','🚂'],
  intro:'Help Ada time two jobs.',model:'A timer shows how long a job takes.',
  teaching:[
    step('How long does it take?','A clap is quick. We use seconds. A drawing takes longer. We use minutes. A long train ride can take hours.',{kind:'units'}),
    step('Start at zero','I start the timer when I start stacking blocks. I stop it when I finish. How long do you think it will take?',{kind:'watch',amount:0}),
    step('Save the time','The timer shows 5 seconds. I record the number 5 and the word seconds. Now I reset the timer for Bayo.',{kind:'watch',amount:5}),
    step('Who was quicker?','I took 5 seconds. Bayo took 8 seconds. We both used seconds. I took less time, so I was quicker. Bayo took longer, so he was slower.',compare(5,8,'seconds','quicker')),
    step('Time a drawing','My drawing took 2 minutes. Bayo took 3 minutes. We both used minutes. His drawing took longer.',compare(2,3,'minutes','slower')),
    step('When or how long?','I started first at 9. Bayo started later at 10. I took 8 minutes. Bayo took only 5 minutes. He started later but finished his job more quickly.',starts([9,8],[10,5],'earlier')),
    step('Count the gaps','The trip starts at 2 and ends at 4. From 2 to 3 is one hour. From 3 to 4 is another hour. That makes 2 hours. Count the gaps between the numbers.',hours('🚂 Trip',2,4)),
  ],
  guided:[unit('👏 One clap',0),unit('🎨 Paint a picture',1),unit('🚆 A long train ride',2),
    timer('🧱 Stack blocks',5,'seconds'),timer('🧸 Pack toys',8,'seconds'),compare(5,8,'seconds','quicker'),
    timer('✏️ Draw a cat',2,'minutes'),compare(2,3,'minutes','slower'),
    hours('📚 Read',1,2),hours('🚲 Ride',1,3),starts([8,6],[9,4],'earlier'),starts([9,3],[8,7],'quicker')],
  check:[unit('👀 One blink',0),unit('🥪 Eat a sandwich',1),unit('🌙 A whole night of sleep',2),
    timer('⚽ Put the ball away',7,'seconds'),timer('🖍️ Colour a boat',4,'minutes'),
    compare(12,7,'seconds','quicker'),compare(7,12,'seconds','slower'),
    hours('🎵 Music',4,5),hours('🚌 Bus trip',9,11),starts([9,4],[8,6],'later'),starts([8,8],[9,3],'quicker')],
  retry:[unit('🫰 Snap your fingers',0),unit('🧩 Finish a small puzzle',1),unit('✈️ A long flight overseas',2),
    timer('📕 Put a book away',6,'seconds'),timer('🖌️ Paint a tree',3,'minutes'),
    compare(6,9,'seconds','quicker'),compare(10,8,'seconds','slower'),
    hours('🏊 Swim',2,3),hours('🎬 Film',3,5),starts([8,7],[10,5],'later'),starts([10,4],[9,6],'quicker')],
};
