import {matching,graph,detective,stories} from './picture-graphs.js';
const step=(title,text,scene)=>({title,text,scene});
const party=(values,names)=>({kind:'party',values,names});
const measure=(values,names,bands)=>({kind:'measure',values,names,bands});
const toys=['Bear','Robot','Duck','Rabbit'];
const guests=['Ada','Tobi','Zainab','Chidi','Bisi','Musa'];
const ages={
  id:'M15-L076',type:'survey-cards',title:'Birthday Card Survey',short:'Birthday Card Survey',art:['🎂','🎈','✉️'],
  intro:'Find out how old our friends are.',model:'Ask each friend once. Make one card for each answer.',
  teaching:[
    step('Ask a friend','We are planning a party. How old is Ada? Tap Ask to find out.','ask'),
    step('One friend, one card','Ada and Tobi are both six. They each need a card. What if we give Ada two cards? Tap Check cards.','duplicate'),
    step('What is data?','Zainab is five. Put her card with the fives. The answers we collect are called data.','classify'),
    step('Children or ages?','Count the cards. Three children answered. Now count the different ages. We see only 5 and 6. That makes two different ages.','different'),
    step('Compare the groups','Two children are six. One child is five. The group of sixes has more children. What if a friend aged five joins us?','equal'),
  ],
  guided:[party([5,6,6,7,5],guests.slice(0,5))],
  check:[party([7,5,6,7,6,7],['Emeka','Bola','Ife','Ayo','Kemi','Umar'])],
  retry:[party([5,5,6,5],['Sola','Efe','Amina','Obi'])],
};
const heights={
  id:'M15-L077',type:'height-survey',title:'Height Line-Up',short:'Height Line-Up',art:['📏','🧸','🤖'],
  intro:'Help us measure our toys.',model:'Start at zero. Read the number beside the top of the toy.',
  teaching:[
    step('Start at zero','Bear is on a block. His feet are too high. Tap Remove block. Watch where his feet land.','zero'),
    step('Read the ruler','Each little space is one centimetre. We write cm for centimetres. Look across from the top of Bear’s strip. It reaches 8. Bear is 8 cm tall.','read'),
    step('A tall wall chart','We measure children from the floor too. Here is the top of a long chart. Follow the line across. Ada is 96 cm tall.','wall'),
    step('Which height repeats?','Two toys are 8 cm tall. Put their cards together. The tallest toy is 9 cm tall. The 8 cm group has the most toys.','repeat'),
    step('How much taller?','The duck is 6 cm tall. The rabbit is 9 cm tall. Count up from 6 to 9. That is 3 extra centimetres.','gap'),
    step('Two heights can share a group','The first box takes 6 or 7 cm. The next box takes 8 or 9 cm. Where will the 7 cm card go?','band'),
  ],
  guided:[measure([95,98,98],['Bola','Ife','Umar']),measure([6,7,8,8],toys,[[6,7],[8,9]])],
  check:[measure([5,7,7,9],['Cat','Elephant','Bear','Rabbit'],[[5,6],[7,9]])],
  retry:[measure([6,6,8],['Duck','Robot','Cat'],[[5,6],[7,9]])],
};
export const m15=[ages,heights,matching,graph,detective,stories];
