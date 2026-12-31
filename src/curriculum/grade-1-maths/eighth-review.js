import { ask, countCards, arrangeNumbers } from './review-questions.js';

const near = n => [n-1,n,n+1];
const count = (prompt,n,hint) => ask(prompt,n,hint,near(n));
const ages = [5,6,7].map(n=>[n+' years old',String(n)]);
function birthday([cards,age]) {
  const total = cards.filter(n=>n===age).length;
  return countCards(count(`Each card shows one child’s age. How many children are ${age} years old?`,total,
    `Count just the cards that say ${age}.`),ages,cards.map(n=>n-5));
}

function heights([a,b,c]) {
  const tallest = Math.max(a,b,c);
  return {...count(`These cards show how tall the toys are in centimetres. How many toys are ${tallest} cm tall?`,
    [a,b,c].filter(h=>h===tallest).length,`Count every card that says ${tallest} cm.`),
    dataFigure:{kind:'cards',rows:[a,b,c].map(h=>[h+' cm',String(h)]),cards:[0,1,2]}};
}

function plot([items,counts,start]) {
  const key = items.length===1?'Each dot means one book.':'Each dot means one vote.';
  const prompt = start ? 'Fix the dots. Each book needs one dot. Tap + or − to change the row.' :
    'Give each fruit one dot. Tap + to add a dot or − to take one away.';
  const answer = items.map((item,i)=>item+' '+counts[i]).join(', ');
  return {...ask(prompt,answer,'Match each picture to one dot. Leave the row empty if there are none.'),
    editGraph:start ?? counts.map(()=>0),recordFigure:{items,counts,original:counts,key}};
}

function graph([a,b,c],kind) {
  const items = ['Mango','Pear','Apple'];
  const counts = [a,b,c];
  const questions = {
    empty:ask('Which fruit got no votes?',items[counts.indexOf(0)],'Look for the fruit with no dots.',items),
    total:count('Each child voted once. How many children voted?',a+b+c,`Count all the dots. ${a} + ${b} + ${c} = ${a+b+c}.`),
    fewer:count('How many fewer votes did pear get than mango?',a-b,'Pair each pear dot with a mango dot. Count the mango dots left over.'),
    switch:count('One child changes from mango to apple. How many apple votes are there now?',c+1,
      `Move one dot from mango to apple. Apple now has ${c} + 1 votes.`),
  };
  return {...questions[kind],recordFigure:{items,counts,title:'Favourite fruit',key:'Each dot means one vote.',vertical:kind==='total'||kind==='empty'}};
}

function model([n,k]) {
  return ask(`${n} birds sit on a wall. ${k} fly away. Which drawing shows what happened?`,
    `Cross out ${k} of ${n} birds`,'Start with all the birds. Cross out only the ones that flew away.',
    [`Cross out ${k} of ${n} birds`,`Add ${k} more birds`,`Cross out ${n-k} of ${n} birds`]);
}
function story([a,b]) {
  return ask(`Ada has ${a} shells. She finds ${b} more. Which sum tells us how many she has now?`,
    `${a} + ${b}`,'She keeps her shells and adds the ones she finds.',[`${a} + ${b}`,`${a} − ${b}`,`${a} + ${a}`]);
}
function mat([space,length]) {
  const options = ['It fits exactly','There is space left','It is too long'];
  return {...ask('Will the blue picnic mat fit in the red space? Compare the squares.',
    options[length===space?0:length<space?1:2],`The mat is ${length} squares long. The space is ${space} squares long.`,options),
    scene:{aligned:true,strips:[space,length]}};
}
function share([total,children]) {
  const each = total/children;
  return {...ask(`Share ${total} apples equally among ${children} plates. Tap a plate to give it an apple.`,
    each+' on each plate','Give each plate one apple at a time until all the apples are shared.'),picnicShare:{total,children}};
}
function pay([a,b]) {
  return {...ask(`A ball costs ${a} naira. A toy car costs ${b} naira. Tap notes to pay for both exactly.`,
    '₦'+(a+b),`Add the prices. ₦${a} + ₦${b} = ₦${a+b}.`),
    scene:{money:{goods:[['⚽','Ball','₦'+a],['🚗','Car','₦'+b]]}},
    payment:{code:'ng',values:[5,10,20],target:a+b,ways:1}};
}

export const eighthReview = {
  id:'G1-Q08',units:['M15','M16'],title:'Review picture graphs and solving problems',
  description:'Count votes, fix a graph and plan a picnic.',
  rounds:['Sort and count','Graph detectives','Maths mysteries','Picnic and shop'],
  icons:['🎂','📊','🔍','🧺'],
  slots:[
    [[[5,6,6,7,5,6],6],[[6,7,5,7,6,7],7],[[5,7,7,5,6,7],5]].map(birthday),
    [[5,7,7],[9,6,5],[6,4,6]].map(heights),
    [[7,4,6,5],[6,9,3,7],[8,5,7,4]].map(numbers=>({...arrangeNumbers(numbers),
      prompt:'Arrange the toy heights from shortest to tallest. Tap the numbers in order. Each number is in centimetres.'})),
    [[2,3],[1,2],[4,2]].map(([a,b])=>({...count('Each toy needs one dot. How many dots do you need in all?',a+b,
      `Count both kinds of toys. ${a} + ${b} = ${a+b}.`),recordFigure:{items:['Ball','Doll'],counts:[a,b],objectsOnly:true}})),
    [[3,1,0],[0,2,3],[2,0,2]].map(values=>plot([['Mango','Pear','Apple'],values])),
    [[4,3],[3,4],[2,1]].map(([n,k])=>plot([['Book'],[n],[k]])),
    [[0,2,3],[4,0,1],[3,2,0]].map(v=>graph(v,'empty')),
    [[3,2,1],[1,4,2],[2,3,3]].map(v=>graph(v,'total')),
    [[5,3,1],[4,1,2],[3,2,2]].map(v=>graph(v,'fewer')),
    [[3,1,2],[2,3,1],[4,2,3]].map(v=>graph(v,'switch')),
    [[7,2],[6,4],[8,3]].map(model),
    [[6,3],[8,5],[7,4]].map(story),
    [[2,6],[3,7],[4,9]].map(([gave,left])=>count(`I gave away ${gave} pencils. I have ${left} left. How many did I have at first?`,
      gave+left,`Put the pencils back. Check that ${gave+left} − ${gave} = ${left}.`)),
    [[7,12],[8,14],[6,10]].map(([a,b])=>count(`I have ${a} balloons. I need ${b}. How many more do I need?`,b-a,
      `Count on from ${a} to ${b}. That takes ${b-a} steps.`)),
    [[12,7],[10,4],[14,6]].map(([a,b])=>count(`Find the missing number. ${a} − □ = ${b}`,a-b,
      `Count back from ${a} to ${b}. You took away ${a-b}.`)),
    [[5,5],[6,4],[4,6]].map(mat),
    [[12,4],[8,2],[10,2]].map(share),
    [[15,5],[8,4],[12,3]].map(([n,size])=>count(`${n} guests sit in rows. Each row has ${size} guests. How many rows are there?`,
      n/size,`Count in steps of ${size} up to ${n}. Each step is one row.`)),
    [[5,10],[10,10],[5,5]].map(pay),
    [6,7,8].map(cost=>count(`A card costs ${cost} kobo. You pay 10 kobo. How many kobo should you get back?`,10-cost,
      `Count up from ${cost} to 10. Check that ${cost} + ${10-cost} = 10.`)),
  ],
};
