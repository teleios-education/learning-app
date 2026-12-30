const step=(title,text,scene)=>({title,text,scene});
const collection=(items,counts)=>({kind:'match',items,counts});
const poll=(items,counts,vertical,title='Favourite fruits')=>({kind:'poll',items,counts,vertical,title});

export const matching={
  id:'M15-L123',title:'One Picture for Each',short:'One Picture for Each',type:'picture-records',art:['⚽','🟣','🚗'],
  intro:'Help pack the toys.',model:'Use one dot for each toy.',
  teaching:[
    step('One toy, one dot','We have three balls and two cars. Put one dot on each toy. Tap Add dots.','cover'),
    step('Keep the dots','Move the dots beside the matching pictures. The picture on the left tells us what to count. It is not an extra toy.','lines'),
    step('Do we have more?','These three dots stand for three balls. What if we spread them out? Guess first. Then tap Spread out.','spread'),
    step('Check the pairs','One car has two dots. Another has none. We need one dot for each car. Tap Fix the dots.','extra'),
    step('Bring the toys back','The toys are hidden. Each dot stands for one toy. Count three ball dots and two car dots. Tap Unpack to check.','unpack'),
  ],
  guided:[collection(['Doll','Car'],[4,2])],
  check:[collection(['Drum','Ball','Truck'],[2,3,1])],
  retry:[collection(['Cup','Spoon'],[3,1])],
};
export const graph={
  id:'M15-L092',title:'Build a Picture Graph',short:'Build a Picture Graph',type:'picture-records',art:['🥭','🍌','🍊'],
  intro:'Ask our friends to choose a fruit.',model:'One dot shows one child’s choice.',
  teaching:[
    step('What is a vote?','Each friend picks one fruit. That choice is a vote. Tap Collect votes to see what the five friends chose.','votes'),
    step('Give the graph a name','A picture graph uses pictures to show our answers. The title tells us what we asked about. The labels tell us which fruit goes where.','title'),
    step('Read the key','The key tells us what one picture means. Here, one dot means one child. Three friends chose mangoes. Put three dots beside Mango.','key'),
    step('Build rows','A row goes across. Two friends chose bananas. Add their dots. Start each row on the left with no gaps. Nobody chose orange, so we keep the Orange label and leave its row empty.','rows'),
    step('Build columns','A column goes up. Start at the bottom. Which fruit has more votes? Turn the graph to see the same five votes in columns.','columns'),
    step('Find the votes again','Count the dots for each fruit. Three mangoes, two bananas and no oranges. Tap Show votes to get the five cards back.','restore'),
  ],
  guided:[poll(['Apple','Pear','Banana'],[2,4,0],false)],
  check:[poll(['Mango','Pear','Apple'],[4,2,0],true)],
  retry:[poll(['Blue','Green','Red'],[2,0,3],false,'Favourite colours')],
};

const repair=(title,items,counts,unit,vertical)=>({kind:'repair',title,items,counts,unit,vertical,key:'● means one '+unit});
export const detective={
  id:'M15-L124',title:'Graph Detective',short:'Graph Detective',type:'picture-records',art:['🔍','📚','🚌'],
  intro:'Can you fix a picture graph?',model:'Match each dot to one object.',
  teaching:[
    step('A missing dot','There are four books on the shelf. One dot means one book. The graph has only three dots. Tap Add a dot to give the last book a dot too.','missing'),
    step('An extra dot','Count the cars. Now count the dots. We have two cars and three dots. Tap Remove a dot to make them match.','duplicateDot'),
    step('A dot in the wrong place','There are two cars and one ball. A car dot is in the Ball row. Move it back. The total stays at three.','wrongPlace'),
    step('Read the labels','Two balls need two dots. Which column shows two dots? The label under it should say Ball.','lostLabel'),
    step('Check the key','We counted books. The key says one dot means one child. That cannot be right. Tap Fix the key.','badKey'),
    step('Big dot, little dot','One big dot and one little dot still mean two toys. Count each one once. Make the dots the same size to help us compare.','size'),
  ],
  guided:[repair('Toy shop',['Drum','Car','Ball'],[3,2,4],'toy',true)],
  check:[repair('At the park',['Bus','Bike','Boat'],[2,4,1],'vehicle',false)],
  retry:[repair('Toy shelf',['Ball','Doll'],[3,2],'toy',true)],
};
const books=(items,counts)=>({kind:'books',title:'Books we read',items,counts,key:'● means one book'});
const snacks=(items,counts)=>({kind:'snacks',items,counts,title:'Picnic votes',key:'● means one vote'});
export const stories={
  id:'M15-L093',title:'What Does the Graph Tell Us?',short:'What Does the Graph Tell Us?',type:'picture-records',art:['📘','🥭','🍐'],
  intro:'Use a picture graph to solve a story.',model:'Count every dot for the total. Match dots to find the difference.',
  teaching:[
    step('How many in all?','Ada read five books. Tobi read three. Count every dot to find how many books they read altogether.','allBooks'),
    step('How many more?','Match one of Ada’s dots with one of Tobi’s. Look for the dots left over. Ada read two more books than Tobi.','moreBooks'),
    step('How many fewer?','Look at the same two extra dots. Tobi read two fewer books than Ada. How many more books will help Tobi catch up?','fewerBooks'),
    step('Compare three groups','Amaka read two books. Ada read the most. Amaka read the fewest. Add all three groups.','threeBooks'),
    step('A friend changes their mind','Five friends chose mangoes. Three chose pears. One friend switches from mango to pear. Will we have more friends?','switchVote'),
    step('A new friend joins','Both fruits have four votes. That is a tie. A new friend votes for pear. Will it still be a tie?','newVote'),
  ],
  guided:[books(['Bisi','Musa','Ife'],[2,5,3]),snacks(['Mango','Pear'],[5,3])],
  check:[books(['Tobi','Amaka','Ada'],[4,3,1]),snacks(['Banana','Apple'],[6,4])],
  retry:[books(['Ife','Bisi','Musa'],[4,2,7]),snacks(['Rice','Yam'],[4,2])],
};
