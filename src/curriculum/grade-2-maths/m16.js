import { as, pick, together, written } from './practice.js';

const work = (kind,data) => as('data-workshop',{ kind,...data });
export const groups = (labels, counts) => labels.map(([label,icon],i) => [label,icon,counts[i]]);
export const sports = [['Football','⚽'],['Tennis','🎾'],['Running','🏃']];
export const traffic = [['Red cars','🚗'],['Blue cars','🚙'],['White cars','🚘']];
export const fruit = [['Apples','🍎'],['Pears','🍐'],['Bananas','🍌']];
export const pets = [['Cats','🐱'],['Dogs','🐶'],['Fish','🐠']];
const produce = [['Tomatoes','🍅'],['Carrots','🥕'],['Maize','🌽']];

const cardsFor = counts => Array.from({length:Math.max(...counts)},(_,step) =>
  [1,0,2].filter(i => step < counts[i])).flat();
const survey = (labels,counts,scene,questions,questionIndex) =>
  work('survey',{ rows:groups(labels,counts),cards:cardsFor(counts),scene,questions,questionIndex });
const tally = (labels,counts) => work('tally',{ rows:groups(labels,counts),cards:cardsFor(counts) });
const chart = (kind,labels,counts,key = 1) => work(kind,{rows:groups(labels,counts), key});
const askChart = (display,labels,counts,key = 1) => work('question',{ rows:groups(labels,counts),display,key });
const dataHint = 'Find the right row. Read its count, or use the key to count what each mark stands for.';
const interpret = (kind,labels,counts,prompt,answer,key = 1) => ({
  ...written(prompt,'',answer,dataHint), dataFigure:{ rows:groups(labels,counts),kind,key },
});
const chooseFrom = (kind,labels,counts,prompt,answer,options) => ({
  ...pick(prompt,'',answer,options,dataHint),dataFigure:{ rows:groups(labels,counts),kind },
});
const order = (kind,labels,counts) => {
  const ordered = groups(labels,counts).sort((a,b) => a[2]-b[2]).map(([label]) => label);
  const answer = ordered.join(', ');
  return chooseFrom(kind,labels,counts,'Arrange the groups from smallest count to biggest. Tap the list in that order.',answer,
    [[ordered[2],ordered[0],ordered[1]].join(', '), answer, [...ordered].reverse().join(', ')]);
};
const ruling = (kind,counts) => {
  const winner = sports[counts.indexOf(Math.max(...counts))][0];
  return chooseFrom(kind,sports,counts,'The toys will play the activity with the most votes. Which activity should they choose?',
    `${winner} with ${Math.max(...counts)} votes`, sports.map(([name],i) => `${name} with ${counts[i]} votes`));
};
const once = pick('How did the survey team avoid counting an item twice?','','They recorded each card once, then moved to the next card.',
  ['They recorded each card once, then moved to the next card.','They counted some cards in every group.'],'One observation belongs to one category in this survey.');
const asks = {
  sports:['What is the toys’ favourite sporting activity?','Which toy is the tallest?','How long does each game last?'],
  produce:['How heavy are all the baskets?','Which types of produce are in the basket?','How far away is the farm?'],
  traffic:['How fast are the cars moving?','Which road are the cars on?','How many cars of each colour pass by?'],
};
const cupsKey = (labels,counts,key,prompt,answer) => interpret('pictures',labels,counts,prompt,answer,key);

export const m16 = [
  {
    id:'G2-M16-L01', unitId:'M16', short:'Ask survey questions and sort cards', title:'Home Survey Team', type:'math-practice',
    art:['📋','🚙','⚽'],
    intro:'Survey the toys and sort what you see. Ask a question the cards can answer, and count each observation once.',
    model:'When each toy chooses one sport, record one vote for each toy. For a traffic survey, sort each car into one colour group. Look at one observation at a time.',
    guided:[survey(sports,[3,2,1],'Each toy picks one sport.',asks.sports,0),
      survey(produce,[2,3,2],'Look inside the farm basket.',asks.produce,1),
      survey(traffic,[2,4,1],'Watch the cars go past, one card at a time.',asks.traffic,2)],
    check:[survey(traffic,[3,2,3],'Count the cars passing the house.',asks.traffic,2), once,
      survey(sports,[2,3,2],'Collect one vote from each toy.',asks.sports,0)],
    retry:[survey(produce,[3,2,3],'Sort the market’s farm cards.',asks.produce,1), once,
      survey(traffic,[2,3,2],'Sort the cars on the next road.',asks.traffic,2)],
  },
  {
    id:'G2-M16-L02', unitId:'M16', short:'Make a tally chart and a table', title:'Tally the Market', type:'math-practice',
    art:['🍎','🍐','🧮'],
    intro:'Count produce for the market. Record each item as a tally mark, then put the counts into a table.',
    model:'Make four straight marks, then cross them with the fifth. Seven marks look like a crossed group of five and two single marks. Write 7 in the table for that row.',
    guided:[tally([['Oranges','🍊'],['Pears','🍐'],['Bananas','🍌']],[7,2,1]),
      interpret('table',fruit,[4,3,2],'Read the table. How many counters would you put in the Pears row?',3)],
    check:[tally(fruit,[8,5,3]), interpret('tally',fruit,[8,5,3],'How many tally marks are in the Pears row?',5)],
    retry:[tally(fruit,[5,6,4]), interpret('table',fruit,[5,6,4],'How many counters belong to the Bananas group?',4)],
  },
  {
    id:'G2-M16-L03', unitId:'M16', short:'Build and read a pictogram', title:'Picture Poll', type:'math-practice',
    art:['🐱','🐶','🐠'],
    intro:'Turn votes into rows of pictures. Read the key first so you know what each picture stands for.',
    model:'With one picture per vote, four football pictures mean four votes for football. Three tennis pictures mean three votes for tennis.',
    guided:[chart('pictures',sports,[4,3,2]), chart('pictures',pets,[4,2,3]),
      interpret('pictures',sports,[4,3,2],'How many votes are there for Tennis?',3)],
    check:[chart('pictures',pets,[5,3,2]),
      chooseFrom('pictures',pets,[2,6,3],'Which pet got the most votes?','Dogs',['Cats','Dogs','Fish']),
      interpret('pictures',pets,[2,6,3],'How many votes are there altogether?',11)],
    retry:[chart('pictures',pets,[2,4,3]), chooseFrom('pictures',pets,[6,2,3],'Which pet got the most votes?','Cats',['Fish','Dogs','Cats']),
      interpret('pictures',pets,[3,4,5],'How many votes were cast altogether?',12)],
  },
  {
    id:'G2-M16-L04', unitId:'M16', short:'Use picture keys of two, five and ten', title:'Picture Key Challenge', type:'math-practice',
    art:['🔑','🍎','🔢'],
    intro:'Make market pictograms where one picture can stand for several objects.',
    model:'Follow the key before counting. With a key of five, three apple pictures stand for fifteen apples. With a key of two, three pictures stand for six.',
    guided:[chart('pictures',fruit,[6,4,2],2), chart('pictures',fruit,[15,10,5],5), chart('pictures',fruit,[20,10,30],10)],
    check:[chart('pictures',fruit,[8,4,6],2), cupsKey(fruit,[15,10,20],5,'How many apples do the three apple pictures stand for?',15),
      chart('pictures',fruit,[20,30,10],10), cupsKey(fruit,[20,30,10],10,'Use the key. How many pears are shown?',30)],
    retry:[chart('pictures',fruit,[6,10,4],2), cupsKey(fruit,[20,15,10],5,'Use the key. How many pears are shown?',15),
      chart('pictures',fruit,[30,20,40],10), cupsKey(fruit,[30,20,40],10,'Use the key. How many bananas are shown?',40)],
  },
  {
    id:'G2-M16-L05', unitId:'M16', short:'Build and read a block diagram', title:'Build the Vote Towers', type:'math-practice',
    art:['🧱','📊','🏆'],
    intro:'Build one block tower per category. Keep the bottoms lined up so the tower heights can be compared.',
    model:'Place one block for each vote. Every column begins at the same line. Read a column from bottom to top to find its total.',
    guided:[chart('blocks',sports,[4,6,2]), together(
      interpret('blocks',sports,[3,5,4],'Read the Football stack. How many votes go in that table row?',3),
      interpret('blocks',sports,[3,5,4],'How many votes go in the Tennis row?',5),
      interpret('blocks',sports,[3,5,4],'How many votes go in the Running row?',4))],
    check:[chart('blocks',sports,[6,8,4]), chooseFrom('blocks',sports,[6,8,4],'Which group has the most votes?','Tennis',['Running','Tennis','Football']),
      interpret('blocks',sports,[6,8,4],'How many more votes has the tallest tower than the shortest?',4)],
    retry:[chart('blocks',sports,[7,4,5]), chooseFrom('blocks',sports,[7,4,5],'Which group has the most votes?','Football',['Tennis','Football','Running']),
      interpret('blocks',sports,[7,4,5],'How many more votes has the tallest tower than the shortest?',3)],
  },
  {
    id:'G2-M16-L06', unitId:'M16', short:'Ask, compare and decide from data', title:'Data Detective', type:'math-practice',
    art:['🔎','📊','🏅'],
    intro:'Read different displays. Ask a question about the data, compare groups, and use the counts to make a decision.',
    model:'A survey shows seven red cars, five blue cars and two white cars. Add the rows to get fourteen. Subtract five from seven to find that there are two more red cars than blue cars.',
    guided:[order('tally',traffic,[7,5,2]), interpret('table',traffic,[7,5,2],'How many cars are there altogether?',14),
      interpret('pictures',traffic,[7,5,2],'How many more red cars are there than blue cars?',2), ruling('blocks',[5,3,2])],
    check:[order('blocks',sports,[8,6,3]), interpret('tally',sports,[8,6,3],'How many votes were cast altogether?',17),
      interpret('pictures',sports,[8,6,3],'How many more Football votes than Tennis votes were cast?',2),
      askChart('table',sports,[8,6,3]), ruling('blocks',[8,6,3])],
    retry:[order('table',sports,[7,3,5]), interpret('blocks',sports,[7,3,5],'How many votes were cast altogether?',15),
      interpret('tally',sports,[7,3,5],'How many more Football votes than Running votes were cast?',2),
      askChart('pictures',sports,[7,3,5]), ruling('blocks',[6,8,2])],
  },
];
