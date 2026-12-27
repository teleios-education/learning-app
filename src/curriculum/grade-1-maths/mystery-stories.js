const hide=(whole,shown,form,icon='🐚',name='shells')=>({whole,shown,form,icon,name});
export const mystery={
  id:'M06-L028',title:'Mystery Number Box',short:'Mystery Number Box',type:'subtract-mystery',art:['🐚','🎁','🔍'],
  intro:'Some shells are under a cup. Can you find out how many?',
  model:'I have eight shells. Five show. Three are hidden. Five and three make eight.',
  teaching:[
    {scene:'whole',title:'Count the shells',text:'I have 8 shells. All 8 together make the whole.'},
    {scene:'cover',title:'Some are hiding',text:'I put a cup over some shells. You can see 5. There are still 8 in all. How many are under the cup?'},
    {scene:'count',title:'Count on from 5',text:'Hold up a finger for each new number. Six, seven, eight. That is 3 fingers. So 3 shells are hiding!'},
    {scene:'join',title:'Lift the cup and check',text:'Here are the 3 hidden shells. Put both parts together. Five and three make eight. We found all 8!'},
    {scene:'first',title:'The box means a missing number',text:'The hidden part can come first. What goes with 5 to make 8? The box stands for 3.'},
    {scene:'minus',title:'What did we take away?',text:'We started with 8. We took some away and 5 stayed. We took away 3. Add 3 back to 5 to check.'},
    {scene:'fix',title:'Could it be 2?',text:'Five and two make seven. We need one more to make eight. The missing part is 3.'},
  ],
  guided:[hide(7,3,'first','🔵','counters'),hide(9,5,'last'),hide(9,7,'minus','🍎','apples')],
  check:[hide(11,7,'last'),hide(10,4,'first','🔵','counters'),hide(10,6,'minus','🍐','pears')],
  retry:[hide(12,7,'last','⚽','balls'),hide(8,6,'first','🟢','counters'),hide(8,5,'minus','🍊','oranges')],
};

const story=(kind,a,b,icon,text)=>({kind,a,b,icon,text});
export const detectives={
  id:'M06-L029',title:'Story Problem Detectives',short:'Story Problem Detectives',type:'subtract-story',art:['🔍','🐦','🚗'],
  intro:'Listen to the story. What do you need to find?',
  model:'Two birds arrive. The group grows. When two fly away, the group gets smaller.',
  teaching:[
    {scene:'arrive',title:'More birds come',text:'There are 5 birds on a roof. Two more land. How many birds are on the roof now?'},
    {scene:'join',title:'Find how many in all',text:'The group grows. Use plus to put the birds together. Five plus two makes seven.'},
    {scene:'leave',title:'Now try a different story',text:'Start again with 5 birds. This time 2 fly away. Will there be more birds or fewer birds on the roof?'},
    {scene:'left',title:'Find how many are left',text:'Two birds left the roof. Use minus to take them away. Five minus two makes three. Seven would be too many!'},
    {scene:'compare',title:'Who has more?',text:'Ada has 5 shells. Tomi has 2. How many more shells does Ada have? Make pairs. Look for shells without a partner.'},
    {scene:'gap',title:'Find the difference',text:'Two pairs match. Ada has 3 extra shells. Use minus to find the difference. Five minus two makes three.'},
  ],
  guided:[
    story('join',4,3,'🍌','Ada has 4 bananas. Mum gives her 3 more. How many does Ada have now?'),
    story('left',4,3,'🍌','Ada has 4 bananas. She gives 3 away. How many does she have left?'),
    story('gap',6,4,'⭐','Ada has 6 stars. Tomi has 4. How many more stars does Ada have?'),
  ],
  check:[
    story('left',9,3,'🚗','There are 9 toy cars on the mat. Tobi puts 3 away. How many are still on the mat?'),
    story('join',9,3,'🍊','There are 9 oranges in a bowl. Tobi adds 3 more. How many are in the bowl now?'),
    story('gap',11,7,'🧱','Ada has 11 blocks. Tomi has 7. How many more blocks does Ada have?'),
  ],
  retry:[
    story('join',8,4,'📕','There are 8 books on a shelf. Ada adds 4 more. How many are on the shelf now?'),
    story('left',8,4,'🧦','There are 8 socks on the floor. Ada picks up 4. How many are still on the floor?'),
    story('gap',8,4,'🐚','Ada has 8 shells. Tomi has 4. How many more shells does Ada have?'),
  ],
};
